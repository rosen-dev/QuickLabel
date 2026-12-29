import { PDFDocument, rgb, type PDFImage } from "pdf-lib";

const MM_TO_PT = 72 / 25.4;

export interface PdfPageSource {
  canvas: HTMLCanvasElement;
  widthMm: number;
  heightMm: number;
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Canvas to PNG conversion failed"));
    }, "image/png");
  });
}

export async function createPdfFromPages(pages: PdfPageSource[]): Promise<Blob> {
  const pdfDoc = await PDFDocument.create();
  const embeddedImages = new Map<HTMLCanvasElement, PDFImage>();

  for (const pageItem of pages) {
    const widthPt = pageItem.widthMm * MM_TO_PT;
    const heightPt = pageItem.heightMm * MM_TO_PT;
    const page = pdfDoc.addPage([widthPt, heightPt]);

    page.drawRectangle({
      x: 0,
      y: 0,
      width: widthPt,
      height: heightPt,
      color: rgb(1, 1, 1)
    });

    let pngImage = embeddedImages.get(pageItem.canvas);
    if (!pngImage) {
      const pngBlob = await canvasToPngBlob(pageItem.canvas);
      const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
      pngImage = await pdfDoc.embedPng(pngBytes);
      embeddedImages.set(pageItem.canvas, pngImage);
    }

    page.drawImage(pngImage, {
      x: 0,
      y: 0,
      width: widthPt,
      height: heightPt
    });
  }

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes.slice()], { type: "application/pdf" });
}
