import { canvasToPngBlob, createPdfFromPages, type PdfPageSource } from "./pdf";
import type { ExportLabelItem, ExportOptions, ExportResult } from "./types";

export type { ExportFormat, ExportLabelItem, ExportOptions, ExportResult } from "./types";

function sanitizeFilename(name: string): string {
  return String(name || "label").trim().replace(/[\\/:*?"<>|]/g, "_") || "label";
}

export async function exportLabels(
  items: ExportLabelItem[],
  options: ExportOptions = {}
): Promise<ExportResult> {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("No items to export");
  }

  const format = options.format || "pdf";
  const dpi = options.dpi || 300;
  const baseName = sanitizeFilename(options.filename || items[0].id);

  if (format === "png") {
    const canvas = await items[0].render(dpi);
    const blob = await canvasToPngBlob(canvas);
    return {
      blob,
      filename: `${baseName}.png`,
      mimeType: "image/png"
    };
  }

  const pages: PdfPageSource[] = [];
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

  const blob = await createPdfFromPages(pages);
  return {
    blob,
    filename: `${baseName}.pdf`,
    mimeType: "application/pdf"
  };
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
