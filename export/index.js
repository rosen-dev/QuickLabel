import { createPdfFromPages } from "./pdf.js";

function sanitizeFilename(name) {
  return String(name || "label").trim().replace(/[\\/:*?"<>|]/g, "_") || "label";
}

function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("PNG export failed"));
    }, "image/png");
  });
}

export async function exportLabels(items, options = {}) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("No items to export");
  }

  const format = options.format || "pdf";
  const dpi = options.dpi || 300;
  const baseName = sanitizeFilename(options.filename || items[0].id);

  if (format === "png") {
    const item = items[0];
    const canvas = await item.render(dpi);
    const blob = await canvasToPngBlob(canvas);
    return {
      blob,
      filename: `${baseName}.png`,
      mimeType: "image/png"
    };
  }

  const pages = [];
  for (const item of items) {
    const canvas = await item.render(dpi);
    const copies = Math.max(1, Number(item.copies) || 1);
    for (let i = 0; i < copies; i++) {
      pages.push({
        canvas,
        widthMm: item.widthMm,
        heightMm: item.heightMm
      });
    }
  }

  const blob = createPdfFromPages(pages);
  return {
    blob,
    filename: `${baseName}.pdf`,
    mimeType: "application/pdf"
  };
}

export function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
