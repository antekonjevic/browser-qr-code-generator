/*
 * Design model and its translation into qr-code-styling options.
 * A "design" holds everything about how the code looks (not what it contains),
 * so it can be saved as a template and re-applied to any content.
 */

export const BODY_SHAPES = [
  { value: "square", label: "Square" },
  { value: "dots", label: "Dots" },
  { value: "rounded", label: "Rounded" },
  { value: "extra-rounded", label: "Extra rounded" },
  { value: "classy", label: "Classy" },
  { value: "classy-rounded", label: "Classy rounded" },
];

export const EYE_FRAME_SHAPES = [
  { value: "square", label: "Square" },
  { value: "extra-rounded", label: "Rounded" },
  { value: "dot", label: "Circle" },
  { value: "rounded", label: "Soft" },
  { value: "classy", label: "Classy" },
  { value: "classy-rounded", label: "Classy rounded" },
  { value: "dots", label: "Dotted", risky: true },
];

export const EYE_BALL_SHAPES = [
  { value: "square", label: "Square" },
  { value: "dot", label: "Circle" },
  { value: "rounded", label: "Soft" },
  { value: "extra-rounded", label: "Rounded" },
  { value: "classy", label: "Classy" },
  { value: "classy-rounded", label: "Classy rounded" },
];

export function defaultDesign() {
  return {
    body: {
      shape: "square",
      mode: "solid", // solid | gradient
      color: "#000000",
      gradientType: "linear", // linear | radial
      color1: "#000000",
      color2: "#0f766e",
      rotation: 45, // degrees, linear only
    },
    eyes: {
      frameShape: "square",
      ballShape: "square",
      customColor: false,
      frameColor: "#000000",
      ballColor: "#000000",
    },
    background: { color: "#ffffff", transparent: false },
    logo: { src: "", size: 0.35, margin: 4, hideBackgroundDots: true },
    ecl: "M", // L | M | Q | H
    margin: 4, // quiet zone, % of image size
  };
}

/**
 * Copy only known keys with matching types from `input` onto a fresh default design.
 * Used for imported templates so a hand-edited or foreign JSON can't break the app.
 */
export function sanitizeDesign(input) {
  const merge = (base, src) => {
    if (!src || typeof src !== "object") return base;
    for (const key of Object.keys(base)) {
      const b = base[key];
      const s = src[key];
      if (b && typeof b === "object") merge(b, s);
      else if (typeof s === typeof b) base[key] = s;
    }
    return base;
  };
  const design = merge(defaultDesign(), input);
  const clamp = (v, lo, hi, fallback) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback);
  const hex = (v, fallback) => (/^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : fallback);
  const pick = (v, list, fallback) => (list.some((o) => o.value === v) ? v : fallback);
  const d = defaultDesign();

  design.body.shape = pick(design.body.shape, BODY_SHAPES, d.body.shape);
  design.body.mode = design.body.mode === "gradient" ? "gradient" : "solid";
  design.body.gradientType = design.body.gradientType === "radial" ? "radial" : "linear";
  design.body.color = hex(design.body.color, d.body.color);
  design.body.color1 = hex(design.body.color1, d.body.color1);
  design.body.color2 = hex(design.body.color2, d.body.color2);
  design.body.rotation = clamp(design.body.rotation, 0, 360, d.body.rotation);
  design.eyes.frameShape = pick(design.eyes.frameShape, EYE_FRAME_SHAPES, d.eyes.frameShape);
  design.eyes.ballShape = pick(design.eyes.ballShape, EYE_BALL_SHAPES, d.eyes.ballShape);
  design.eyes.frameColor = hex(design.eyes.frameColor, d.eyes.frameColor);
  design.eyes.ballColor = hex(design.eyes.ballColor, d.eyes.ballColor);
  design.background.color = hex(design.background.color, d.background.color);
  design.logo.size = clamp(design.logo.size, 0.1, 0.5, d.logo.size);
  design.logo.margin = clamp(design.logo.margin, 0, 20, d.logo.margin);
  design.margin = clamp(design.margin, 0, 15, d.margin);
  if (!["L", "M", "Q", "H"].includes(design.ecl)) design.ecl = "M";
  // Only embedded images are allowed: a remote URL would make the browser
  // contact a third-party server, which this app promises never to do.
  if (!/^data:image\//.test(design.logo.src)) design.logo.src = "";
  return design;
}

function paint(body) {
  if (body.mode !== "gradient") return { color: body.color, gradient: undefined };
  return {
    color: body.color1,
    gradient: {
      type: body.gradientType,
      rotation: (body.rotation * Math.PI) / 180,
      colorStops: [
        { offset: 0, color: body.color1 },
        { offset: 1, color: body.color2 },
      ],
    },
  };
}

// qr-code-styling maps each character to one byte, which mangles anything
// outside Latin-1. Pre-encoding to UTF-8 bytes (one char per byte) fixes that.
function toUtf8ByteString(text) {
  if (!/[^\u0020-\u007e]/.test(text)) return text; // plain ASCII: nothing to do
  return Array.from(new TextEncoder().encode(text), (b) => String.fromCharCode(b)).join("");
}

/**
 * @param {string} data   text to encode
 * @param {object} design see defaultDesign()
 * @param {number} size   output width/height in px
 * @param {"svg"|"canvas"} type
 */
export function buildQrOptions(data, design, size, type = "svg") {
  const body = paint(design.body);
  const frame = design.eyes.customColor ? { color: design.eyes.frameColor } : body;
  const ball = design.eyes.customColor ? { color: design.eyes.ballColor } : body;
  const scale = size / 300; // logo margin is defined relative to a 300px preview

  return {
    type,
    width: size,
    height: size,
    data: toUtf8ByteString(data),
    margin: Math.round((size * design.margin) / 100),
    qrOptions: { typeNumber: 0, errorCorrectionLevel: design.ecl },
    image: design.logo.src || undefined,
    imageOptions: {
      hideBackgroundDots: design.logo.hideBackgroundDots,
      imageSize: design.logo.size,
      margin: Math.round(design.logo.margin * scale),
      saveAsBlob: true,
    },
    dotsOptions: { type: design.body.shape, ...body },
    cornersSquareOptions: { type: design.eyes.frameShape, ...frame },
    cornersDotOptions: { type: design.eyes.ballShape, ...ball },
    backgroundOptions: { color: design.background.transparent ? "transparent" : design.background.color },
  };
}
