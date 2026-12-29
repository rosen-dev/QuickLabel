import { THEME } from "../config.js";
import { splitPrice } from "../utils.js";
import { roundRectPath } from "./primitives.js";

export function measureHorizontalPrice(ctx, intPart, decPart, unitText, u, sizes, scale = 1) {
  const s = u * scale;
  const intSize = sizes.intSize * s;
  const decSize = sizes.decSize * s;
  const unitSize = sizes.unitSize * s;
  const dotSize = decPart ? sizes.dotSize * s : 0;
  const dotMargin = decPart ? sizes.dotMargin * s : 0;
  const dotLeft = decPart ? sizes.dotLeft * s : 0;

  ctx.font = `900 ${intSize}px ${THEME.fontNum}`;
  const intW = ctx.measureText(intPart).width;
  ctx.font = `900 ${decSize}px ${THEME.fontNum}`;
  const decW = decPart ? ctx.measureText(decPart).width : 0;
  ctx.font = `800 ${unitSize}px ${THEME.fontCn}`;
  const unitW = unitText ? ctx.measureText(unitText).width : 0;
  const tailW = Math.max(decW, unitW);
  const tailMarginL = tailW > 0 ? sizes.tailMarginL * s : 0;
  const totalW = intW + dotMargin + dotSize + tailMarginL + tailW;

  return {
    intSize,
    decSize,
    unitSize,
    dotSize,
    dotMargin,
    dotLeft,
    intW,
    tailW,
    tailMarginL,
    totalW
  };
}

function fitHorizontalPrice(ctx, intPart, decPart, unitText, u, sizes, maxWidth) {
  let shrink = 1;
  let metrics = measureHorizontalPrice(ctx, intPart, decPart, unitText, u, sizes, 1);
  if (metrics.totalW > maxWidth) {
    shrink = maxWidth / metrics.totalW;
    metrics = measureHorizontalPrice(ctx, intPart, decPart, unitText, u, sizes, shrink);
  }
  return { metrics, shrink };
}

function drawHorizontalPriceTokens(
  ctx,
  { startX, baselineY, decTopY, unitY, unitBaseline, intPart, decPart, unitText, metrics, u, shrink }
) {
  let cursorX = startX;

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `900 ${metrics.intSize}px ${THEME.fontNum}`;
  ctx.fillText(intPart, cursorX, baselineY);
  cursorX += metrics.intW;

  if (decPart) {
    const dotX = cursorX + metrics.dotLeft;
    const dotY = baselineY - metrics.dotSize;
    roundRectPath(ctx, dotX, dotY, metrics.dotSize, metrics.dotSize, 0.24 * u * shrink);
    ctx.fill();
    cursorX += metrics.dotMargin + metrics.dotSize;
  }

  if (metrics.tailW > 0) {
    cursorX += metrics.tailMarginL;
    const tailCenterX = cursorX + metrics.tailW / 2;
    ctx.textAlign = "center";

    if (decPart) {
      ctx.textBaseline = "top";
      ctx.font = `900 ${metrics.decSize}px ${THEME.fontNum}`;
      ctx.fillText(decPart, tailCenterX, decTopY);
    }

    if (unitText) {
      ctx.textBaseline = unitBaseline;
      ctx.font = `800 ${metrics.unitSize}px ${THEME.fontCn}`;
      ctx.fillText(unitText, tailCenterX, unitY);
    }
  }
}

export function drawHorizontalPrice(ctx, badgeX, badgeY, badgeW, badgeH, intPart, decPart, unitText, u, sizes) {
  ctx.fillStyle = "#ffffff";
  const padX = (sizes.padX ?? 0.8) * u;
  const maxContentW = Math.max(10, badgeW - padX * 2);
  const { metrics, shrink } = fitHorizontalPrice(ctx, intPart, decPart, unitText, u, sizes, maxContentW);

  const intVisualH = metrics.intSize * 0.72;
  const useCentered = Boolean(sizes.compact) || shrink < 1;
  const baselineY = useCentered
    ? badgeY + (badgeH + intVisualH) / 2
    : badgeY + badgeH - sizes.padBottom * u;
  const decTopY = useCentered
    ? baselineY - intVisualH - 0.1 * u * shrink
    : badgeY + sizes.padTop * u;

  drawHorizontalPriceTokens(ctx, {
    startX: badgeX + (badgeW - metrics.totalW) / 2,
    baselineY,
    decTopY,
    unitY: baselineY,
    unitBaseline: "alphabetic",
    intPart,
    decPart,
    unitText,
    metrics,
    u,
    shrink
  });
}

function drawStackedPriceRow(ctx, x, areaTop, areaBottom, w, padX, intPart, decPart, u, sizes) {
  const maxRowW = Math.max(10, w - padX * 2);
  let shrink = 1;

  const measureRow = (scale) => {
    const s = u * scale;
    const intSize = sizes.intSize * s;
    const decSize = sizes.decSize * s;
    const dotSize = decPart ? sizes.dotSize * s : 0;
    const dotGap = decPart ? sizes.dotGap * s : 0;
    ctx.font = `900 ${intSize}px ${THEME.fontNum}`;
    const iw = ctx.measureText(intPart).width;
    ctx.font = `900 ${decSize}px ${THEME.fontNum}`;
    const dw = decPart ? ctx.measureText(decPart).width : 0;
    return {
      intSize,
      decSize,
      dotSize,
      dotGap,
      iw,
      total: iw + (decPart ? dotSize + dotGap + dw : 0)
    };
  };

  let m = measureRow(1);
  if (m.total > maxRowW) {
    shrink = maxRowW / m.total;
    m = measureRow(shrink);
  }

  const intVisualH = m.intSize * 0.72;
  const baselineY = areaTop + (areaBottom - areaTop + intVisualH) / 2;
  let cursorX = x + (w - m.total) / 2;

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `900 ${m.intSize}px ${THEME.fontNum}`;
  ctx.fillText(intPart, cursorX, baselineY);
  cursorX += m.iw;

  if (decPart) {
    const dotX = cursorX + m.dotGap * 0.42;
    const dotY = baselineY - m.dotSize;
    roundRectPath(ctx, dotX, dotY, m.dotSize, m.dotSize, 0.24 * u * shrink);
    ctx.fill();
    cursorX += m.dotGap + m.dotSize;

    ctx.textBaseline = "top";
    ctx.font = `900 ${m.decSize}px ${THEME.fontNum}`;
    ctx.fillText(decPart, cursorX, baselineY - intVisualH - 0.1 * u * shrink);
  }
}

export function drawVerticalStackedPrice(ctx, x, y, w, h, intPart, decPart, unitStr, u, sizes) {
  ctx.fillStyle = "#ffffff";
  const unitSize = sizes.unitSize * u;
  const padTop = sizes.padTop * u;
  const padBottom = sizes.padBottom * u;
  const padX = sizes.padX * u;

  if (unitStr) {
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.font = `800 ${unitSize}px ${THEME.fontCn}`;
    ctx.fillText(unitStr, x + w / 2, y + h - padBottom);
  }

  const areaTop = y + padTop;
  const areaBottom = y + h - padBottom - (unitStr ? unitSize + 1.0 * u : 0);
  drawStackedPriceRow(ctx, x, areaTop, areaBottom, w, padX, intPart, decPart, u, sizes);
}

export function drawWholesaleBadge(ctx, x, y, w, h, priceText, unitText, u, sizes) {
  roundRectPath(ctx, x, y, w, h, 2.2 * u);
  ctx.fillStyle = THEME.wholesale;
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
    ctx.font = `900 ${labelSize}px ${THEME.fontCn}`;
    ctx.fillText("批发价", x + w / 2, y + padTop);

    if (unitStr) {
      ctx.textBaseline = "bottom";
      ctx.font = `800 ${unitSize}px ${THEME.fontCn}`;
      ctx.fillText(unitStr, x + w / 2, y + h - padBottom);
    }

    const areaTop = y + padTop + labelSize + 0.6 * u;
    const areaBottom = y + h - padBottom - (unitStr ? unitSize + 0.6 * u : 0);
    drawStackedPriceRow(ctx, x, areaTop, areaBottom, w, padX, intPart, decPart, u, sizes);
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
  ctx.font = `900 ${labelSize}px ${THEME.fontCn}`;
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, labelColX, y + padY + step * (idx + 0.5));
  });

  const rightAreaX = x + padX + labelSize + 0.8 * u;
  const rightAreaW = Math.max(10, x + w - padX - rightAreaX);
  const priceMetrics = {
    intSize: sizes.intSize,
    decSize: sizes.decSize,
    unitSize: sizes.unitSize,
    dotSize: sizes.dotSize,
    dotMargin: sizes.dotGap,
    dotLeft: sizes.dotGap * 0.42,
    tailMarginL: 0.25
  };

  const { metrics, shrink } = fitHorizontalPrice(ctx, intPart, decPart, unitStr, u, priceMetrics, rightAreaW);
  const intVisualH = metrics.intSize * 0.72;
  const baselineY = y + (h + intVisualH) / 2;
  const shrunk = shrink < 1;

  drawHorizontalPriceTokens(ctx, {
    startX: rightAreaX + (rightAreaW - metrics.totalW) / 2,
    baselineY,
    decTopY: shrunk ? baselineY - intVisualH - 0.1 * u * shrink : y + padY + 0.3 * u,
    unitY: shrunk ? baselineY : y + h - padY - 0.2 * u,
    unitBaseline: shrunk ? "alphabetic" : "bottom",
    intPart,
    decPart,
    unitText: unitStr,
    metrics,
    u,
    shrink
  });
}
