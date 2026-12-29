import { BASE_LABEL_MM, MM_TO_INCH, THEME } from "../config.js";
import { splitPrice } from "../utils.js";
import {
  createCardCanvas,
  drawContainedImage,
  drawHeaderFrame,
  drawTitleStack,
  getTitleLines,
  measureTitleStackHeight,
  roundRectPath
} from "./primitives.js";
import {
  drawHorizontalPrice,
  drawVerticalStackedPrice,
  drawWholesaleBadge,
  measureHorizontalPrice
} from "./price-badges.js";

const HORIZONTAL_PRICE_CFG = {
  full: {
    intSize: 13.2,
    dotSize: 1.65,
    dotMargin: 0.6,
    dotLeft: 0.28,
    decSize: 7.6,
    unitSize: 2.4,
    tailMarginL: 0.25,
    padTop: 0.8,
    padBottom: 0.7,
    padX: 1.8,
    minW: 25.2,
    compact: false
  },
  compact: {
    intSize: 7.4,
    dotSize: 0.95,
    dotMargin: 0.4,
    dotLeft: 0.18,
    decSize: 3.9,
    unitSize: 1.55,
    tailMarginL: 0.14,
    padX: 0.95,
    minW: 15.2,
    compact: true
  }
};

const VERTICAL_COMPACT_PRICE_CFG = {
  intSize: 8.6,
  dotSize: 1.1,
  dotMargin: 0.44,
  dotLeft: 0.2,
  decSize: 4.4,
  unitSize: 1.85,
  tailMarginL: 0.16,
  padX: 0.75,
  compact: true
};

const VERTICAL_STACKED_PRICE_CFG = {
  intSize: 13.8,
  decSize: 5.2,
  dotSize: 1.15,
  dotGap: 0.36,
  unitSize: 2.55,
  padX: 0.6,
  padTop: 2.2,
  padBottom: 1.8
};

const HORIZONTAL_WHOLESALE_CFG = {
  vertical: false,
  labelSize: 3.4,
  unitSize: 2.4,
  intSize: 13.2,
  decSize: 7.6,
  dotSize: 1.65,
  dotGap: 0.6,
  padX: 1.1,
  padY: 0.5
};

const VERTICAL_WHOLESALE_CFG = {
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
};

function computeUnitPx(state, dpi) {
  const pxPerMm = dpi / MM_TO_INCH;
  return Math.min(state.widthMm / BASE_LABEL_MM.width, state.heightMm / BASE_LABEL_MM.height) * pxPerMm;
}

export function renderHorizontalCanvas(state, dpi) {
  const u = computeUnitPx(state, dpi);
  const { canvas, ctx, widthPx, heightPx } = createCardCanvas(state.widthMm, state.heightMm, u, dpi);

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
  const priceCfg = hasWs ? HORIZONTAL_PRICE_CFG.compact : HORIZONTAL_PRICE_CFG.full;
  const lines = getTitleLines(state, u);

  const measured = measureHorizontalPrice(ctx, intPart, decPart, unitText, u, priceCfg, 1);
  const naturalBadgeW = Math.max(priceCfg.minW * u, measured.totalW + priceCfg.padX * 2 * u);
  const minTitlesW = lines.length > 0 ? Math.min(headerW * 0.35, 18 * u) : 0;
  const badgeW = Math.min(Math.max(10, headerW - minTitlesW), naturalBadgeW);
  const badgeX = headerX + headerW - badgeW;

  ctx.save();
  roundRectPath(ctx, headerX, headerY, headerW, headerH, headerRadius);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.clip();

  roundRectPath(ctx, badgeX, headerY, badgeW, headerH, 1.6 * u, 0, 0, 1.6 * u);
  ctx.fillStyle = THEME.primary;
  ctx.fill();

  const titlesW = badgeX - headerX;
  const titlePadX = (hasWs ? 0.9 : 1.2) * u;
  drawTitleStack(ctx, lines, headerX + titlesW / 2, headerY, headerH, Math.max(0, titlesW - titlePadX * 2), 0.32 * u);
  drawHorizontalPrice(ctx, badgeX, headerY, badgeW, headerH, intPart, decPart, unitText, u, priceCfg);
  ctx.restore();

  drawHeaderFrame(ctx, headerX, headerY, headerW, headerH, headerRadius, dpi);

  if (hasWs) {
    drawWholesaleBadge(
      ctx,
      headerX + headerW + wsGap,
      headerY,
      wsW,
      headerH,
      state.wholesalePrice,
      state.wholesaleUnit,
      u,
      HORIZONTAL_WHOLESALE_CFG
    );
  }

  const imgY = headerY + headerH + gap;
  drawContainedImage(ctx, state.image, padX, imgY, innerW, heightPx - imgY - padBottom);

  ctx.restore();
  return canvas;
}

export function renderVerticalCanvas(state, dpi) {
  const u = computeUnitPx(state, dpi);
  const { canvas, ctx, widthPx, heightPx } = createCardCanvas(state.heightMm, state.widthMm, u, dpi);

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

  const lines = getTitleLines(state, u, {
    lineHeights: { t1: 1.08, t2: 1.08, t3: 1.12 }
  });
  const titleGap = 0.75 * u;
  const titlePadY = 3.2 * u;
  const titleBoxH = measureTitleStackHeight(lines, titleGap) + titlePadY * 2;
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
  ctx.fillStyle = THEME.primary;
  ctx.fill();

  drawTitleStack(ctx, lines, headerX + headerW / 2, headerY, titleBoxH, Math.max(0, headerW - 2.0 * u), titleGap);

  if (hasWs) {
    drawHorizontalPrice(ctx, headerX, badgeY, headerW, badgeH, intPart, decPart, unitText, u, VERTICAL_COMPACT_PRICE_CFG);
  } else {
    drawVerticalStackedPrice(ctx, headerX, badgeY, headerW, badgeH, intPart, decPart, unitText, u, VERTICAL_STACKED_PRICE_CFG);
  }
  ctx.restore();

  drawHeaderFrame(ctx, headerX, headerY, headerW, headerH, headerRadius, dpi);

  if (hasWs) {
    drawWholesaleBadge(
      ctx,
      headerX,
      headerY + headerH + 1.8 * u,
      headerW,
      29.5 * u,
      state.wholesalePrice,
      state.wholesaleUnit,
      u,
      VERTICAL_WHOLESALE_CFG
    );
  }

  const imgX = headerX + headerW + gap;
  drawContainedImage(ctx, state.image, imgX, padY, widthPx - imgX - padRight, innerH);

  ctx.restore();
  return canvas;
}
