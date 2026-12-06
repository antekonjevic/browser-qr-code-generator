import QRCodeStyling from "qr-code-styling";
import { buildQrOptions } from "./qrOptions.js";

export const FORMATS = [
  { value: "png", label: "PNG", note: "Best for screens and most uses" },
  { value: "svg", label: "SVG", note: "Vector, scales to any size (print)" },
  { value: "pdf", label: "PDF", note: "100 × 100 mm page for print" },
  { value: "jpeg", label: "JPG", note: "No transparency" },
  { value: "webp", label: "WEBP", note: "Small file size" },
];

export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/** Render the code at full size and download it. Everything happens locally. */
export async function downloadQR({ data, design, size, format, filename = "qr-code" }) {
  // JPG and PDF have no transparency: put the code on white instead of black.
  const opaque = (format === "jpeg" || format === "pdf") && design.background.transparent;
  const d = opaque ? { ...design, background: { color: "#ffffff", transparent: false } } : design;

  const qr = new QRCodeStyling(buildQrOptions(data, d, size, format === "svg" ? "svg" : "canvas"));

  if (format === "pdf") {
    const png = await qr.getRawData("png");
    const { jsPDF } = await import("jspdf"); // loaded only when someone exports a PDF
    const doc = new jsPDF({ unit: "mm", format: [100, 100] });
    doc.addImage(await blobToDataURL(png), "PNG", 0, 0, 100, 100);
    doc.save(`${filename}.pdf`);
    return;
  }

  const blob = await qr.getRawData(format);
  saveBlob(blob, `${filename}.${format === "jpeg" ? "jpg" : format}`);
}
