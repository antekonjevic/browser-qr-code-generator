import { defaultDesign, sanitizeDesign } from "./qrOptions.js";
import { saveBlob } from "./exporter.js";

/*
 * Templates are designs (colors, shapes, logo, settings), never content.
 * Saved templates live only in this browser's localStorage.
 */

const STORAGE_KEY = "qr-generator.templates.v1";

const preset = (name, patch) => {
  const d = defaultDesign();
  for (const [k, v] of Object.entries(patch)) Object.assign(d[k], v);
  return { id: `preset-${name.toLowerCase()}`, name, design: d, builtIn: true };
};

export const BUILT_IN_TEMPLATES = [
  preset("Classic", {}),
  preset("Ocean", {
    body: {
      shape: "dots",
      mode: "gradient",
      gradientType: "linear",
      color1: "#0369a1",
      color2: "#4338ca",
      rotation: 45,
    },
    eyes: { frameShape: "extra-rounded", ballShape: "dot" },
  }),
  preset("Sunset", {
    body: { shape: "rounded", mode: "gradient", gradientType: "radial", color1: "#c2410c", color2: "#be185d" },
    eyes: { frameShape: "extra-rounded", ballShape: "extra-rounded" },
  }),
  preset("Forest", {
    body: { shape: "classy-rounded", color: "#14532d" },
    eyes: {
      frameShape: "classy-rounded",
      ballShape: "classy-rounded",
      customColor: true,
      frameColor: "#15803d",
      ballColor: "#14532d",
    },
    background: { color: "#f0fdf4" },
  }),
  preset("Ink", {
    body: { shape: "extra-rounded", color: "#1e1b4b" },
    eyes: { frameShape: "dot", ballShape: "dot", customColor: true, frameColor: "#4f46e5", ballColor: "#1e1b4b" },
    background: { color: "#fefce8" },
  }),
  preset("Candy", {
    body: {
      shape: "dots",
      mode: "gradient",
      gradientType: "linear",
      color1: "#9333ea",
      color2: "#db2777",
      rotation: 90,
    },
    eyes: {
      frameShape: "rounded",
      ballShape: "rounded",
      customColor: true,
      frameColor: "#9333ea",
      ballColor: "#db2777",
    },
  }),
];

export function loadSavedTemplates() {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(list) ? list.map((t) => ({ ...t, design: sanitizeDesign(t.design) })) : [];
  } catch {
    return [];
  }
}

function persist(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.map(({ id, name, design }) => ({ id, name, design }))));
  } catch (cause) {
    throw new Error("Browser storage is full. Remove a template or use a smaller logo.", { cause });
  }
}

export function saveTemplate(list, name, design) {
  const entry = {
    id: `t-${Date.now()}`,
    name: name.trim() || "My template",
    design: JSON.parse(JSON.stringify(design)),
  };
  const next = [entry, ...list];
  persist(next);
  return next;
}

export function deleteTemplate(list, id) {
  const next = list.filter((t) => t.id !== id);
  persist(next);
  return next;
}

export function exportTemplateFile(name, design) {
  const json = JSON.stringify({ app: "browser-qr-code-generator", version: 1, name, design }, null, 2);
  const safe = (name || "qr-design").replace(/[^a-z0-9-_]+/gi, "-").toLowerCase();
  saveBlob(new Blob([json], { type: "application/json" }), `${safe}.json`);
}

export async function importTemplateFile(file) {
  if (file.size > 10 * 1024 * 1024) throw new Error("File is too large.");
  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    throw new Error("That file is not a valid template (JSON expected).");
  }
  if (!parsed || typeof parsed.design !== "object") throw new Error("That file does not contain a QR design.");
  return { name: typeof parsed.name === "string" ? parsed.name : "Imported", design: sanitizeDesign(parsed.design) };
}
