/*
 * Generic logo presets, drawn for this project (no brand logos).
 * White line icons on a colored circle so they stay readable on any QR color.
 */
const icon = (bg, inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="${bg}"/>` +
  `<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;

const toDataUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export const LOGO_PRESETS = [
  {
    id: "web",
    label: "Website",
    src: toDataUrl(
      icon("#2563eb", '<circle cx="32" cy="32" r="16"/><ellipse cx="32" cy="32" rx="7" ry="16"/><path d="M16 32h32"/>'),
    ),
  },
  {
    id: "mail",
    label: "Email",
    src: toDataUrl(
      icon("#dc2626", '<rect x="15" y="20" width="34" height="24" rx="3"/><path d="M16 22l16 12 16-12"/>'),
    ),
  },
  {
    id: "phone",
    label: "Phone",
    src: toDataUrl(icon("#16a34a", '<rect x="22" y="14" width="20" height="36" rx="4"/><path d="M29 44h6"/>')),
  },
  {
    id: "chat",
    label: "Message",
    src: toDataUrl(icon("#0891b2", '<path d="M16 20h32v20H28l-8 7v-7h-4z"/><path d="M24 30h0M32 30h0M40 30h0"/>')),
  },
  {
    id: "wifi",
    label: "Wi-Fi",
    src: toDataUrl(
      icon(
        "#7c3aed",
        '<path d="M14 27a26 26 0 0 1 36 0"/><path d="M20 33a17 17 0 0 1 24 0"/><path d="M26 39a8 8 0 0 1 12 0"/><path d="M32 45h0"/>',
      ),
    ),
  },
  {
    id: "location",
    label: "Location",
    src: toDataUrl(
      icon(
        "#ea580c",
        '<path d="M32 50s-13-13-13-23a13 13 0 0 1 26 0c0 10-13 23-13 23z"/><circle cx="32" cy="27" r="5"/>',
      ),
    ),
  },
  {
    id: "calendar",
    label: "Event",
    src: toDataUrl(
      icon("#db2777", '<rect x="16" y="19" width="32" height="29" rx="3"/><path d="M16 28h32M24 14v9M40 14v9"/>'),
    ),
  },
  {
    id: "contact",
    label: "Contact",
    src: toDataUrl(icon("#0f766e", '<circle cx="32" cy="26" r="7"/><path d="M19 47a13 13 0 0 1 26 0"/>')),
  },
];

/**
 * Read a user-chosen image file into a data URL, entirely in the browser.
 * Large raster images are scaled down so saved templates stay small.
 */
export function readLogoFile(file, maxSide = 600) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image file."));
    if (file.size > 5 * 1024 * 1024) return reject(new Error("Image is larger than 5 MB."));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the file."));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (file.type === "image/svg+xml") return resolve(dataUrl);
      const img = new Image();
      img.onerror = () => reject(new Error("Could not load the image."));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        if (scale === 1 && file.size < 300 * 1024) return resolve(dataUrl);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
