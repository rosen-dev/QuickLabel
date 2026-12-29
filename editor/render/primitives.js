import { MM_TO_INCH, THEME } from "../config.js";

export function roundRectPath(ctx, x, y, w, h, tl, tr = tl, br = tl, bl = tl) {
  const maxR = Math.max(0, Math.min(w, h) / 2);
  const rTL = Math.max(0, Math.min(tl, maxR));
  const rTR = Math.max(0, Math.min(tr, maxR));
  const rBR = Math.max(0, Math.min(br, maxR));
  const rBL = Math.max(0, Math.min(bl, maxR));

  ctx.beginPath();
  ctx.moveTo(x + rTL, y);
  ctx.lineTo(x + w - rTR, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rTR);
  ctx.lineTo(x + w, y + h - rBR);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rBR, y + h);
  ctx.lineTo(x + rBL, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rBL);
  ctx.lineTo(x, y + rTL);
  ctx.quadraticCurveTo(x, y, x + rTL, y);
  ctx.closePath();
}

export function createCardCanvas(widthMm, heightMm, u, dpi) {
  const pxPerMm = dpi / MM_TO_INCH;
  const widthPx = Math.round(widthMm * pxPerMm);
  const heightPx = Math.round(heightMm * pxPerMm);

  const canvas = document.createElement("canvas");
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to acquire 2D canvas context");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  ctx.clearRect(0, 0, widthPx, heightPx);
  roundRectPath(ctx, 0, 0, widthPx, heightPx, 4.2 * u);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.save();
  ctx.clip();

  return { canvas, ctx, widthPx, heightPx };
}

export function fitEllipsis(ctx, text, maxWidth) {
  if (!text || maxWidth <= 0) return "";
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 0 && ctx.measureText(out + "…").width > maxWidth) {
    out = out.slice(0, -1);
  }
  return out ? out + "…" : "";
}

export function getTitleLines(
  state,
  u,
  {
    scales = { t1: 4.4, t2: 4.4, t3: 2.55 },
    lineHeights = { t1: 1.04, t2: 1.04, t3: 1.08 }
  } = {}
) {
  const specs = [
    { text: (state.title1 || "").trim(), size: scales.t1 * u, weight: 900, alpha: 1, lineHeight: lineHeights.t1 },
    { text: (state.title2 || "").trim(), size: scales.t2 * u, weight: 900, alpha: 1, lineHeight: lineHeights.t2 },
    { text: (state.title3 || "").trim(), size: scales.t3 * u, weight: 700, alpha: 0.92, lineHeight: lineHeights.t3 }
  ];
  return specs.filter((item) => item.text.length > 0);
}

export function measureTitleStackHeight(lines, lineGap) {
  if (lines.length === 0) return 0;
  return lines.reduce((sum, item) => sum + item.size * item.lineHeight, 0) + lineGap * (lines.length - 1);
}

export function drawTitleStack(ctx, lines, centerX, areaY, areaH, maxW, lineGap) {
  if (lines.length === 0 || maxW <= 0) return;
  const totalH = measureTitleStackHeight(lines, lineGap);
  let y = areaY + (areaH - totalH) / 2;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const item of lines) {
    const h = item.size * item.lineHeight;
    ctx.save();
    ctx.globalAlpha = item.alpha;
    ctx.fillStyle = THEME.primary;
    ctx.font = `${item.weight} ${item.size}px ${THEME.fontCn}`;
    ctx.fillText(fitEllipsis(ctx, item.text, maxW), centerX, y + h / 2);
    ctx.restore();
    y += h + lineGap;
  }
}

export function drawHeaderFrame(ctx, x, y, w, h, radius, dpi) {
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.strokeStyle = THEME.primary;
  ctx.lineWidth = Math.max(1, Math.round(dpi / 220));
  ctx.stroke();
}

export function drawContainedImage(ctx, img, x, y, w, h) {
  if (!img || !img.naturalWidth || !img.naturalHeight || w <= 0 || h <= 0) return;
  const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const drawX = x + (w - drawW) / 2;
  const drawY = y + (h - drawH) / 2;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
}

export function rotateCanvasMinus90(source) {
  const out = document.createElement("canvas");
  out.width = source.height;
  out.height = source.width;
  const ctx = out.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to acquire 2D canvas context for rotation");
  }
  ctx.translate(0, out.height);
  ctx.rotate(-Math.PI / 2);
  ctx.drawImage(source, 0, 0);
  return out;
}
