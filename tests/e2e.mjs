/*
 * End-to-end test: builds the app, serves it, drives it in Chrome, downloads
 * codes and decodes them with two independent QR readers (jsQR and ZXing).
 * A code passes if at least one reader returns exactly the expected text.
 *
 * Run with `npm test`. Requires Google Chrome to be installed.
 */
import { chromium } from "playwright-core";
import jsQR from "jsqr";
import { readBarcodes } from "zxing-wasm/reader";
import { PNG } from "pngjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 4179;
const APP = `http://localhost:${PORT}/`;
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), "qr-e2e-"));
const KEEP = process.argv.includes("--keep");

const { CONTENT_TYPES } = await import("../src/lib/payloads.js");
const build = (id, values) => {
  const t = CONTENT_TYPES.find((x) => x.id === id);
  return t.build({ ...t.defaults, ...values });
};

/* ---------- decoding ---------- */

function decodeJsQR(file) {
  const png = PNG.sync.read(fs.readFileSync(file));
  const d = png.data;
  for (let i = 0; i < d.length; i += 4) {
    // flatten alpha onto white, as a printed or screen background would
    const a = d[i + 3] / 255;
    for (let c = 0; c < 3; c++) d[i + c] = Math.round(d[i + c] * a + 255 * (1 - a));
    d[i + 3] = 255;
  }
  const r = jsQR(new Uint8ClampedArray(d), png.width, png.height);
  return r ? Buffer.from(r.binaryData).toString("utf8") : null;
}

async function decodeZXing(file) {
  const z = await readBarcodes(new Blob([fs.readFileSync(file)]), { formats: ["QRCode"], tryHarder: true });
  return z[0] ? Buffer.from(z[0].bytes).toString("utf8") : null;
}

/* ---------- build and serve ---------- */

console.log("Building…");
execSync("npx vite build --logLevel error", { cwd: ROOT, stdio: "inherit" });

const server = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], {
  cwd: ROOT,
  stdio: "ignore",
});
for (let i = 0; i < 40; i++) {
  try {
    if ((await fetch(APP)).ok) break;
  } catch {
    await new Promise((r) => setTimeout(r, 250));
  }
}

/* ---------- harness ---------- */

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
const pageErrors = [];
const externalRequests = [];
page.on("pageerror", (e) => pageErrors.push(e.message));
page.on("console", (m) => m.type() === "error" && pageErrors.push(m.text()));
page.on("request", (r) => {
  const u = r.url();
  if (!u.startsWith(APP) && !u.startsWith("data:") && !u.startsWith("blob:")) externalRequests.push(u);
});

let pass = 0;
let fail = 0;
const report = (ok, name, detail = "") => {
  ok ? pass++ : fail++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail}`);
};

const tab = (label) => page.getByRole("tab", { name: label, exact: true }).click();
const fill = (label, value) => page.getByLabel(label, { exact: true }).fill(value);
const openPanel = async (name) => {
  const d = page.locator("details.panel", { has: page.locator("summary", { hasText: name }) });
  if ((await d.getAttribute("open")) === null) await d.locator("summary").click();
};

async function download(format) {
  await page.waitForTimeout(150); // preview re-render debounce
  const [dl] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: `Download ${format}` }).click(),
  ]);
  const file = path.join(OUT, dl.suggestedFilename().replace(/(\.\w+)$/, `-${Date.now()}$1`));
  await dl.saveAs(file);
  return file;
}

async function expectScan(name, expected) {
  const file = await download("PNG");
  const a = decodeJsQR(file);
  const b = await decodeZXing(file);
  const ok = a === expected || b === expected;
  let detail = "";
  if (ok && a !== b) detail = `  (read by ${a === expected ? "jsQR" : "ZXing"} only)`;
  if (!ok)
    detail = `\n   expected: ${JSON.stringify(expected)}\n   jsQR:     ${JSON.stringify(a)}\n   ZXing:    ${JSON.stringify(b)}`;
  report(ok, name, detail);
}

async function expectFile(name, format, minBytes = 500) {
  const file = await download(format);
  const size = fs.statSync(file).size;
  report(size >= minBytes, name, ` (${format}, ${size} bytes)`);
}

/* ---------- tests ---------- */

try {
  await page.goto(APP);
  await page.waitForSelector(".qr-box svg");
  await page.getByLabel(/Image size/).fill("600"); // smaller exports keep the run fast

  // Content types: the downloaded code must contain exactly what payloads.js builds.
  await tab("URL");
  await fill("Website URL", "https://github.com/some/repo?x=1&y=2");
  await expectScan("url", "https://github.com/some/repo?x=1&y=2");

  await tab("Text");
  const unicode = "Čćžšđ – 你好 – emoji 🎉";
  await fill("Your text", unicode);
  await expectScan("text with non-Latin characters", unicode);

  await tab("Email");
  await fill("Email address", "test@example.com");
  await fill("Subject", "Hello there");
  await fill("Message", "Line one & two");
  await expectScan("email", build("email", { to: "test@example.com", subject: "Hello there", body: "Line one & two" }));

  await tab("Phone");
  await fill("Phone number", "+1 (555) 123-4567");
  await expectScan("phone", "tel:+15551234567");

  await tab("SMS");
  await fill("Phone number", "+1 555 123 4567");
  await fill("Message", "Hi there");
  await expectScan("sms", "SMSTO:+15551234567:Hi there");

  await tab("vCard");
  const vc = {
    firstName: "Jane",
    lastName: "Doe-Müller",
    mobile: "+1 555 123 4567",
    email: "jane@example.com",
    company: "ACME; Inc.",
    city: "Springfield",
    country: "USA",
    website: "https://example.com",
  };
  for (const [label, key] of [
    ["First name", "firstName"],
    ["Last name", "lastName"],
    ["Mobile", "mobile"],
    ["Email", "email"],
    ["Company", "company"],
    ["City", "city"],
    ["Country", "country"],
    ["Website", "website"],
  ]) {
    await fill(label, vc[key]);
  }
  await expectScan("vcard", build("vcard", vc));

  await tab("MeCard");
  await fill("First name", "Jane");
  await fill("Last name", "Doe");
  await fill("Phone", "+1 555 000 1111");
  await expectScan("mecard", build("mecard", { firstName: "Jane", lastName: "Doe", phone: "+1 555 000 1111" }));

  await tab("Wi-Fi");
  await fill("Network name (SSID)", "My;Net");
  await fill("Password", "p@ss:word");
  await expectScan("wifi with special characters", build("wifi", { ssid: "My;Net", password: "p@ss:word" }));

  await tab("Event");
  await fill("Event title", "Launch party");
  await fill("Starts", "2026-12-24T18:30");
  await fill("Ends", "2026-12-24T22:00");
  await expectScan(
    "event",
    build("event", { title: "Launch party", start: "2026-12-24T18:30", end: "2026-12-24T22:00" }),
  );

  await tab("Location");
  await fill("Latitude", "45.815");
  await fill("Longitude", "15.9819");
  await expectScan("location", build("location", { lat: "45.815", lng: "15.9819" }));

  await tab("Crypto");
  const addr = "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh";
  await fill("Receiver address", addr);
  await fill("Amount", "0.01");
  await expectScan("crypto", build("crypto", { address: addr, amount: "0.01" }));

  // Designs: every shape, template and logo must still scan.
  await tab("URL");
  const URL_DATA = "https://example.com/design-test";
  await fill("Website URL", URL_DATA);

  await openPanel("Templates");
  for (const t of ["Ocean", "Sunset", "Forest", "Ink", "Candy", "Classic"]) {
    await page.locator("button.template-card", { hasText: t }).click();
    await expectScan(`template ${t}`, URL_DATA);
  }

  await openPanel("Shapes");
  for (const group of ["Body shape", "Eye frame shape", "Eye ball shape"]) {
    const radios = page.getByRole("radiogroup", { name: group }).getByRole("radio");
    const n = await radios.count();
    for (let i = 0; i < n; i++) {
      await radios.nth(i).click();
      await expectScan(`${group}: ${await radios.nth(i).getAttribute("title")}`, URL_DATA);
    }
    await radios.first().click();
  }

  await openPanel("Logo");
  for (const name of ["Website", "Wi-Fi", "Contact"]) {
    await page.locator(`button.logo-option[title="${name}"]`).click();
    await expectScan(`logo preset ${name}`, URL_DATA);
  }
  await page.locator("input[type=file][accept^='image']").setInputFiles(path.join(ROOT, "public/favicon.svg"));
  await page.getByLabel(/Logo size/).fill("0.45");
  await expectScan("uploaded logo at 45%", URL_DATA);

  await openPanel("Colors");
  await page.getByRole("button", { name: "Gradient" }).click();
  await page.getByLabel("Transparent").check();
  await expectScan("gradient on transparent background", URL_DATA);

  // Other formats: just check a plausible file comes out.
  await expectFile("svg download", "SVG");
  await expectFile("pdf download", "PDF", 5000);
  await expectFile("jpg download", "JPG");
  await expectFile("webp download", "WEBP");

  // Templates persist in localStorage across reloads.
  await page.getByLabel("Save current design as").fill("E2E test");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.reload();
  await page.waitForSelector(".qr-box svg");
  await openPanel("Templates");
  report((await page.locator(".template-card.saved").count()) === 1, "saved template survives reload");

  // A malformed import is rejected with a message, not a crash.
  const importFile = path.join(OUT, "bad.json");
  fs.writeFileSync(importFile, "{ not json");
  await page.locator("input[type=file][accept*='json']").setInputFiles(importFile);
  report(/not a valid template/.test(await page.locator(".error").textContent()), "invalid import shows an error");

  // Too much content shows a message instead of a broken image.
  await tab("Text");
  await fill("Your text", "x".repeat(5000));
  await page.waitForTimeout(300);
  report(/Too much content/.test((await page.locator(".stage-message").textContent()) || ""), "overflow message");

  report(pageErrors.length === 0, "no page errors", pageErrors.length ? `\n   ${pageErrors.join("\n   ")}` : "");
  report(
    externalRequests.length === 0,
    "no external network requests",
    externalRequests.length ? `\n   ${externalRequests.join("\n   ")}` : "",
  );
} finally {
  await browser.close();
  server.kill();
  if (KEEP) console.log(`Downloads kept in ${OUT}`);
  else fs.rmSync(OUT, { recursive: true, force: true });
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
