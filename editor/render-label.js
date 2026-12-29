const MM_TO_INCH = 25.4;
const THEME_COLOR = "#183084";
const WHOLESALE_COLOR = "#c82333";
const FONT_CN = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif';
const FONT_NUM = '"DIN Alternate", "Bahnschrift", "Arial Black", "Helvetica Neue", "Microsoft YaHei", sans-serif';

function roundRectPath(ctx, x, y, w, h, tl, tr = tl, br = tl, bl = tl) {
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
}

function fitEllipsis(ctx, text, maxWidth) {
  if (!text || ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 0 && ctx.measureText(out + "…").width > maxWidth) {
    out = out.slice(0, -1);
  }
  return out + "…";
}

function getTitleLines(state, u, scales = { t1: 4.4, t2: 4.4, t3: 2.55 }) {
  const specs = [
    { text: (state.title1 || "").trim(), size: scales.t1 * u, weight: 900, alpha: 1 },
    { text: (state.title2 || "").trim(), size: scales.t2 * u, weight: 900, alpha: 1 },
    { text: (state.title3 || "").trim(), size: scales.t3 * u, weight: 700, alpha: 0.92 }
  ];
  return specs.filter((item) => item.text.length > 0);
}

function drawTitleStack(ctx, lines, centerX, areaY, areaH, maxW, lineGap) {
  if (lines.length === 0) return;
  const totalH = lines.reduce((sum, item) => sum + item.size * 1.08, 0) + lineGap * (lines.length - 1);
  let y = areaY + (areaH - totalH) / 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const item of lines) {
    const h = item.size * 1.08;
    ctx.save();
    ctx.globalAlpha = item.alpha;
    ctx.fillStyle = THEME_COLOR;
    ctx.font = `${item.weight} ${item.size}px ${FONT_CN}`;
    ctx.fillText(fitEllipsis(ctx, item.text, maxW), centerX, y + h / 2);
    ctx.restore();
    y += h + lineGap;
  }
}

export function splitPrice(rawPrice) {
  const raw = String(rawPrice || "").replace(/[^\d.]/g, "");
  const parts = raw.split(".");
  const intPart = parts[0] || "0";
  const decPart = parts.length > 1 && parts[1].length > 0 ? parts[1].slice(0, 2) : "";
  return { intPart, decPart };
}

function drawHorizontalPrice(ctx, badgeX, badgeY, badgeW, badgeH, intPart, decPart, unitText, u, sizes) {
  ctx.fillStyle = "#ffffff";
  const intSize = sizes.intSize * u;
  const decSize = sizes.decSize * u;
  const unitSize = sizes.unitSize * u;
  ctx.font = `900 ${intSize}px ${FONT_NUM}`;
  const intW = ctx.measureText(intPart).width;
  const dotSize = decPart ? sizes.dotSize * u : 0;
  const dotMargin = decPart ? sizes.dotMargin * u : 0;
  ctx.font = `900 ${decSize}px ${FONT_NUM}`;
  const decW = decPart ? ctx.measureText(decPart).width : 0;
  ctx.font = `700 ${unitSize}px ${FONT_CN}`;
  const unitW = unitText ? ctx.measureText(unitText).width : 0;
  const tailW = Math.max(decW, unitW);
  const tailMarginL = sizes.tailMarginL * u;
  const contentW = intW + dotMargin + dotSize + tailMarginL + tailW;

  let cursorX = badgeX + (badgeW - contentW) / 2;
  const intVisualH = intSize * 0.72;
  const priceBottomY = sizes.compact
    ? badgeY + (badgeH + intVisualH) / 2
    : badgeY + badgeH - sizes.padBottom * u;

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `900 ${intSize}px ${FONT_NUM}`;
  ctx.fillText(intPart, cursorX, priceBottomY);
  cursorX += intW;

  if (decPart) {
    const dotX = cursorX + sizes.dotLeft * u;
    const dotY = priceBottomY - dotSize;
    roundRectPath(ctx, dotX, dotY, dotSize, dotSize, 0.24 * u);
    ctx.fill();
    cursorX += dotMargin + dotSize;
  }

  cursorX += tailMarginL;
  const tailCenterX = cursorX + tailW / 2;
  ctx.textAlign = "center";

  if (decPart) {
    const decTopY = sizes.compact
      ? priceBottomY - intVisualH - 0.1 * u
      : badgeY + sizes.padTop * u;
    ctx.textBaseline = "top";
    ctx.font = `900 ${decSize}px ${FONT_NUM}`;
    ctx.fillText(decPart, tailCenterX, decTopY);
  }

  if (unitText) {
    ctx.textBaseline = "alphabetic";
    ctx.font = `700 ${unitSize}px ${FONT_CN}`;
    ctx.fillText(unitText, tailCenterX, priceBottomY);
  }
}

function drawVerticalStackedPrice(ctx, x, y, w, h, intPart, decPart, unitStr, u, sizes) {
  ctx.fillStyle = "#ffffff";
  const unitSize = sizes.unitSize * u;
  const padTop = sizes.padTop * u;
  const padBottom = sizes.padBottom * u;
  const padX = sizes.padX * u;

  if (unitStr) {
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.font = `800 ${unitSize}px ${FONT_CN}`;
    ctx.fillText(unitStr, x + w / 2, y + h - padBottom);
  }

  const maxRowW = Math.max(10, w - padX * 2);
  let intSize = sizes.intSize * u;
  let decSize = sizes.decSize * u;
  let dotSize = decPart ? sizes.dotSize * u : 0;
  let dotGap = decPart ? sizes.dotGap * u : 0;

  const measureV = () => {
    ctx.font = `900 ${intSize}px ${FONT_NUM}`;
    const iw = ctx.measureText(intPart).width;
    ctx.font = `900 ${decSize}px ${FONT_NUM}`;
    const dw = decPart ? ctx.measureText(decPart).width : 0;
    return { iw, dw, total: iw + (decPart ? dotSize + dotGap + dw : 0) };
  };

  let m = measureV();
  if (m.total > maxRowW) {
    const shrink = maxRowW / m.total;
    intSize *= shrink;
    decSize *= shrink;
    dotSize *= shrink;
    dotGap *= shrink;
    m = measureV();
  }

  const areaTop = y + padTop;
  const areaBottom = y + h - padBottom - (unitStr ? unitSize + 1.0 * u : 0);
  const intVisualH = intSize * 0.72;
  const baselineY = areaTop + (areaBottom - areaTop + intVisualH) / 2;
  let cursorX = x + (w - m.total) / 2;

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `900 ${intSize}px ${FONT_NUM}`;
  ctx.fillText(intPart, cursorX, baselineY);
  cursorX += m.iw;

  if (decPart) {
    const dotX = cursorX + dotGap * 0.42;
    const dotY = baselineY - dotSize;
    roundRectPath(ctx, dotX, dotY, dotSize, dotSize, 0.24 * u);
    ctx.fill();
    cursorX += dotGap + dotSize;

    ctx.textBaseline = "top";
    ctx.font = `900 ${decSize}px ${FONT_NUM}`;
    ctx.fillText(decPart, cursorX, baselineY - intVisualH - 0.1 * u);
  }
}

function drawWholesaleBadge(ctx, x, y, w, h, priceText, unitText, u, sizes) {
  roundRectPath(ctx, x, y, w, h, 2.2 * u);
  ctx.fillStyle = WHOLESALE_COLOR;
  ctx.fill();

  const { intPart, decPart } = splitPrice(priceText);
  const unitStr = String(unitText || "").trim();
  ctx.fillStyle = "#ffffff";

  if (sizes.vertical) {
    const labelSize = sizes.labelSize * u;
    const unitSize = sizes.unitSize * u;
    const padTop = sizes.padTop * u;
    const padBottom = sizes.padBottom * u;
    const padX = sizes.padX * u;

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = `900 ${labelSize}px ${FONT_CN}`;
    ctx.fillText("批发价", x + w / 2, y + padTop);

    if (unitStr) {
      ctx.textBaseline = "bottom";
      ctx.font = `800 ${unitSize}px ${FONT_CN}`;
      ctx.fillText(unitStr, x + w / 2, y + h - padBottom);
    }

    const maxRowW = Math.max(10, w - padX * 2);
    let intSize = sizes.intSize * u;
    let decSize = sizes.decSize * u;
    let dotSize = decPart ? sizes.dotSize * u : 0;
    let dotGap = decPart ? sizes.dotGap * u : 0;

    const measureV = () => {
      ctx.font = `900 ${intSize}px ${FONT_NUM}`;
      const iw = ctx.measureText(intPart).width;
      ctx.font = `900 ${decSize}px ${FONT_NUM}`;
      const dw = decPart ? ctx.measureText(decPart).width : 0;
      return { iw, dw, total: iw + (decPart ? dotSize + dotGap + dw : 0) };
    };

    let m = measureV();
    if (m.total > maxRowW) {
      const shrink = maxRowW / m.total;
      intSize *= shrink;
      decSize *= shrink;
      dotSize *= shrink;
      dotGap *= shrink;
      m = measureV();
    }

    const areaTop = y + padTop + labelSize + 0.6 * u;
    const areaBottom = y + h - padBottom - (unitStr ? unitSize + 0.6 * u : 0);
    const intVisualH = intSize * 0.72;
    const baselineY = areaTop + (areaBottom - areaTop + intVisualH) / 2;
    let cursorX = x + (w - m.total) / 2;

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = `900 ${intSize}px ${FONT_NUM}`;
    ctx.fillText(intPart, cursorX, baselineY);
    cursorX += m.iw;

    if (decPart) {
      const dotX = cursorX + dotGap * 0.42;
      const dotY = baselineY - dotSize;
      roundRectPath(ctx, dotX, dotY, dotSize, dotSize, 0.24 * u);
      ctx.fill();
      cursorX += dotGap + dotSize;

      ctx.textBaseline = "top";
      ctx.font = `900 ${decSize}px ${FONT_NUM}`;
      ctx.fillText(decPart, cursorX, baselineY - intVisualH - 0.1 * u);
    }
    return;
  }

  const labelSize = sizes.labelSize * u;
  const padX = sizes.padX * u;
  const padY = sizes.padY * u;
  const labelColX = x + padX + labelSize / 2;
  const chars = ["批", "发", "价"];
  const step = (h - padY * 2) / chars.length;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 ${labelSize}px ${FONT_CN}`;
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, labelColX, y + padY + step * (idx + 0.5));
  });

  const rightAreaX = x + padX + labelSize + 0.8 * u;
  const rightAreaW = Math.max(10, x + w - padX - rightAreaX);
  let intSize = sizes.intSize * u;
  let decSize = sizes.decSize * u;
  let unitSize = sizes.unitSize * u;
  let dotSize = decPart ? sizes.dotSize * u : 0;
  let dotGap = decPart ? sizes.dotGap * u : 0;
  let tailGap = 0.25 * u;

  const measureH = () => {
    ctx.font = `900 ${intSize}px ${FONT_NUM}`;
    const iw = ctx.measureText(intPart).width;
    ctx.font = `900 ${decSize}px ${FONT_NUM}`;
    const dw = decPart ? ctx.measureText(decPart).width : 0;
    ctx.font = `800 ${unitSize}px ${FONT_CN}`;
    const uw = unitStr ? ctx.measureText(unitStr).width : 0;
    const tw = Math.max(dw, uw);
    return { iw, dw, uw, tw, total: iw + (decPart ? dotSize + dotGap : 0) + tailGap + tw };
  };

  let m = measureH();
  if (m.total > rightAreaW) {
    const shrink = rightAreaW / m.total;
    intSize *= shrink;
    decSize *= shrink;
    unitSize *= shrink;
    dotSize *= shrink;
    dotGap *= shrink;
    tailGap *= shrink;
    m = measureH();
  }

  const intVisualH = intSize * 0.72;
  const baselineY = y + (h + intVisualH) / 2;
  let cursorX = rightAreaX + (rightAreaW - m.total) / 2;

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `900 ${intSize}px ${FONT_NUM}`;
  ctx.fillText(intPart, cursorX, baselineY);
  cursorX += m.iw;

  if (decPart) {
    const dotX = cursorX + dotGap * 0.42;
    const dotY = baselineY - dotSize;
    roundRectPath(ctx, dotX, dotY, dotSize, dotSize, 0.24 * u);
    ctx.fill();
    cursorX += dotGap + dotSize;
  }

  cursorX += tailGap;
  const tailCenterX = cursorX + m.tw / 2;
  ctx.textAlign = "center";

  if (decPart) {
    ctx.textBaseline = "top";
    ctx.font = `900 ${decSize}px ${FONT_NUM}`;
    ctx.fillText(decPart, tailCenterX, y + padY + 0.3 * u);
  }

  if (unitStr) {
    ctx.textBaseline = "bottom";
    ctx.font = `800 ${unitSize}px ${FONT_CN}`;
    ctx.fillText(unitStr, tailCenterX, y + h - padY - 0.2 * u);
  }
}

function drawContainedImage(ctx, img, x, y, w, h) {
  if (!img || !img.naturalWidth || !img.naturalHeight || w <= 0 || h <= 0) return;
  const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const drawX = x + (w - drawW) / 2;
  const drawY = y + (h - drawH) / 2;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
}

function renderHorizontalCanvas(state, dpi) {
  const pxPerMm = dpi / MM_TO_INCH;
  const widthPx = Math.round(state.widthMm * pxPerMm);
  const heightPx = Math.round(state.heightMm * pxPerMm);
  const u = Math.min(state.widthMm / 90, state.heightMm / 60) * pxPerMm;

  const canvas = document.createElement("canvas");
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, widthPx, heightPx);
  roundRectPath(ctx, 0, 0, widthPx, heightPx, 4.2 * u);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.save();
  ctx.clip();

  const padTop = 2.2 * u;
  const padX = 3.0 * u;
  const padBottom = 2.4 * u;
  const gap = 1.8 * u;
  const innerW = widthPx - padX * 2;
  const hasWs = Boolean(state.showWholesale);
  const wsGap = 1.0 * u;
  const wsW = 35.5 * u;
  const headerW = hasWs ? Math.max(20, innerW - wsW - wsGap) : innerW * 0.82;
  const headerH = 13.2 * u;
  const headerRadius = 2.2 * u;
  const headerX = padX;
  const headerY = padTop;

  const { intPart, decPart } = splitPrice(state.price);
  const unitText = (state.unit || "").trim();

  const priceCfg = hasWs
    ? { intSize: 7.4, dotSize: 0.95, dotMargin: 0.4, dotLeft: 0.18, decSize: 3.9, unitSize: 1.55, tailMarginL: 0.14, padTop: 1.15, padBottom: 1.1, minW: 15.2, compact: true }
    : { intSize: 13.2, dotSize: 1.65, dotMargin: 0.6, dotLeft: 0.28, decSize: 7.6, unitSize: 2.4, tailMarginL: 0.25, padTop: 0.8, padBottom: 0.7, minW: 25.2, compact: false };

  ctx.font = `900 ${priceCfg.intSize * u}px ${FONT_NUM}`;
  const intW = ctx.measureText(intPart).width;
  const dotSize = decPart ? priceCfg.dotSize * u : 0;
  const dotMargin = decPart ? priceCfg.dotMargin * u : 0;
  ctx.font = `900 ${priceCfg.decSize * u}px ${FONT_NUM}`;
  const decW = decPart ? ctx.measureText(decPart).width : 0;
  ctx.font = `700 ${priceCfg.unitSize * u}px ${FONT_CN}`;
  const unitW = unitText ? ctx.measureText(unitText).width : 0;
  const badgeW = Math.max(priceCfg.minW * u, 2.0 * u + intW + dotMargin + dotSize + priceCfg.tailMarginL * u + Math.max(decW, unitW));
  const badgeX = headerX + headerW - badgeW;

  ctx.save();
  roundRectPath(ctx, headerX, headerY, headerW, headerH, headerRadius);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.clip();

  roundRectPath(ctx, badgeX, headerY, badgeW, headerH, 1.6 * u, 0, 0, 1.6 * u);
  ctx.fillStyle = THEME_COLOR;
  ctx.fill();

  const titlesW = badgeX - headerX;
  const lines = getTitleLines(state, u);
  drawTitleStack(ctx, lines, headerX + titlesW / 2, headerY, headerH, Math.max(10, titlesW - 1.8 * u), 0.32 * u);

  drawHorizontalPrice(ctx, badgeX, headerY, badgeW, headerH, intPart, decPart, unitText, u, priceCfg);

  ctx.restore();

  roundRectPath(ctx, headerX, headerY, headerW, headerH, headerRadius);
  ctx.strokeStyle = THEME_COLOR;
  ctx.lineWidth = Math.max(1, Math.round(dpi / 220));
  ctx.stroke();

  if (hasWs) {
    const wsX = headerX + headerW + wsGap;
    drawWholesaleBadge(ctx, wsX, headerY, wsW, headerH, state.wholesalePrice, state.wholesaleUnit, u, {
      vertical: false,
      labelSize: 3.4,
      unitSize: 2.4,
      intSize: 13.2,
      decSize: 7.6,
      dotSize: 1.65,
      dotGap: 0.6,
      padX: 1.1,
      padY: 0.5
    });
  }

  const imgY = headerY + headerH + gap;
  drawContainedImage(ctx, state.image, padX, imgY, innerW, heightPx - imgY - padBottom);

  ctx.restore();
  return canvas;
}

function renderVerticalCanvas(state, dpi) {
  const pxPerMm = dpi / MM_TO_INCH;
  const widthPx = Math.round(state.heightMm * pxPerMm);
  const heightPx = Math.round(state.widthMm * pxPerMm);
  const u = Math.min(state.widthMm / 90, state.heightMm / 60) * pxPerMm;

  const canvas = document.createElement("canvas");
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, widthPx, heightPx);
  roundRectPath(ctx, 0, 0, widthPx, heightPx, 4.2 * u);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.save();
  ctx.clip();

  const padLeft = 2.2 * u;
  const padRight = 2.4 * u;
  const padY = 3.0 * u;
  const gap = 1.8 * u;
  const innerH = heightPx - padY * 2;
  const headerW = 20.6 * u;
  const headerRadius = 2.2 * u;
  const headerX = padLeft;
  const headerY = padY;
  const hasWs = Boolean(state.showWholesale);
  const badgeH = (hasWs ? 10.6 : 19.5) * u;

  const lines = getTitleLines(state, u);
  const titleGap = 0.75 * u;
  const titlePadY = 3.2 * u;
  const titlesTotalH = lines.length > 0
    ? lines.reduce((sum, item) => sum + item.size * 1.08, 0) + titleGap * (lines.length - 1)
    : 4.4 * u;
  const titleBoxH = titlesTotalH + titlePadY * 2;
  const headerH = titleBoxH + badgeH;
  const badgeY = headerY + titleBoxH;

  const { intPart, decPart } = splitPrice(state.price);
  const unitText = (state.unit || "").trim();

  ctx.save();
  roundRectPath(ctx, headerX, headerY, headerW, headerH, headerRadius);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.clip();

  roundRectPath(ctx, headerX, badgeY, headerW, badgeH, 1.6 * u, 1.6 * u, 0, 0);
  ctx.fillStyle = THEME_COLOR;
  ctx.fill();

  drawTitleStack(ctx, lines, headerX + headerW / 2, headerY, titleBoxH, Math.max(10, headerW - 2.0 * u), titleGap);

  if (hasWs) {
    const vPriceCfg = { intSize: 8.6, dotSize: 1.1, dotMargin: 0.44, dotLeft: 0.2, decSize: 4.4, unitSize: 1.85, tailMarginL: 0.16, padTop: 1.1, padBottom: 1.15, compact: true };
    drawHorizontalPrice(ctx, headerX, badgeY, headerW, badgeH, intPart, decPart, unitText, u, vPriceCfg);
  } else {
    drawVerticalStackedPrice(ctx, headerX, badgeY, headerW, badgeH, intPart, decPart, unitText, u, {
      intSize: 13.8,
      decSize: 5.2,
      dotSize: 1.15,
      dotGap: 0.36,
      unitSize: 2.55,
      padX: 0.6,
      padTop: 2.2,
      padBottom: 1.8
    });
  }

  ctx.restore();

  roundRectPath(ctx, headerX, headerY, headerW, headerH, headerRadius);
  ctx.strokeStyle = THEME_COLOR;
  ctx.lineWidth = Math.max(1, Math.round(dpi / 220));
  ctx.stroke();

  if (hasWs) {
    const wsY = headerY + headerH + 1.8 * u;
    const wsH = 29.5 * u;
    drawWholesaleBadge(ctx, headerX, wsY, headerW, wsH, state.wholesalePrice, state.wholesaleUnit, u, {
      vertical: true,
      labelSize: 4.0,
      unitSize: 2.55,
      intSize: 13.8,
      decSize: 5.2,
      dotSize: 1.15,
      dotGap: 0.36,
      padX: 0.6,
      padTop: 2.4,
      padBottom: 2.2
    });
  }

  const imgX = headerX + headerW + gap;
  drawContainedImage(ctx, state.image, imgX, padY, widthPx - imgX - padRight, innerH);

  ctx.restore();
  return canvas;
}

function rotateCanvasMinus90(source) {
  const out = document.createElement("canvas");
  out.width = source.height;
  out.height = source.width;
  const ctx = out.getContext("2d");
  ctx.translate(0, out.height);
  ctx.rotate(-Math.PI / 2);
  ctx.drawImage(source, 0, 0);
  return out;
}

export function renderLabelToCanvas(state, dpi = 300) {
  const canvas = state.template === "vertical"
    ? renderVerticalCanvas(state, dpi)
    : renderHorizontalCanvas(state, dpi);
  return state.rotated ? rotateCanvasMinus90(canvas) : canvas;
}
