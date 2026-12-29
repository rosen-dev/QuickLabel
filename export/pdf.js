const MM_TO_PT = 72 / 25.4;

function dataUrlToBytes(dataUrl) {
  const base64 = dataUrl.split(",")[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function concatBytes(chunks) {
  let total = 0;
  for (const chunk of chunks) total += chunk.length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

function canvasToJpegDataUrl(canvas) {
  const flat = document.createElement("canvas");
  flat.width = canvas.width;
  flat.height = canvas.height;
  const ctx = flat.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, flat.width, flat.height);
  ctx.drawImage(canvas, 0, 0);
  return flat.toDataURL("image/jpeg", 0.96);
}

export function createPdfFromPages(pages) {
  const encoder = new TextEncoder();
  const parts = [];
  const offsets = [0];
  let byteLength = 0;

  const pushBytes = (bytes) => {
    parts.push(bytes);
    byteLength += bytes.length;
  };
  const pushText = (text) => pushBytes(encoder.encode(text));

  const addObject = (num, content) => {
    offsets[num] = byteLength;
    pushText(`${num} 0 obj\n`);
    if (typeof content === "string") {
      pushText(content);
    } else {
      for (const piece of content) {
        if (typeof piece === "string") pushText(piece);
        else pushBytes(piece);
      }
    }
    pushText("\nendobj\n");
  };

  pushText("%PDF-1.4\n");

  const pageIds = pages.map((_, i) => 3 + i * 3);
  const totalObjects = 2 + pages.length * 3;

  addObject(1, "<< /Type /Catalog /Pages 2 0 R >>");
  addObject(2, `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`);

  pages.forEach((page, index) => {
    const pageId = 3 + index * 3;
    const contentId = pageId + 1;
    const imageId = pageId + 2;
    const wPt = (page.widthMm * MM_TO_PT).toFixed(4);
    const hPt = (page.heightMm * MM_TO_PT).toFixed(4);
    const imgBytes = dataUrlToBytes(canvasToJpegDataUrl(page.canvas));
    const stream = `q ${wPt} 0 0 ${hPt} 0 0 cm /Im0 Do Q`;

    addObject(
      pageId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt} ${hPt}] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    addObject(contentId, `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    addObject(imageId, [
      `<< /Type /XObject /Subtype /Image /Width ${page.canvas.width} /Height ${page.canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`,
      imgBytes,
      "\nendstream"
    ]);
  });

  const xrefOffset = byteLength;
  pushText(`xref\n0 ${totalObjects + 1}\n0000000000 65535 f \n`);
  for (let i = 1; i <= totalObjects; i++) {
    pushText(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }
  pushText(`trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return new Blob([concatBytes(parts)], { type: "application/pdf" });
}
