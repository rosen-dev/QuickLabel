import { computePreviewMetrics, splitPrice } from "./utils.js";

function syncLine(el, value) {
  const text = String(value || "").trim();
  el.textContent = text;
  el.classList.toggle("hidden", !text);
}

function syncPriceBlock(block, rawPrice, rawUnit) {
  const { intPart, decPart } = splitPrice(rawPrice);
  const hasDecimal = decPart.length > 0;
  const unitText = String(rawUnit || "").trim();

  block.int.textContent = intPart;
  block.dot.classList.toggle("hidden", !hasDecimal);
  block.dec.textContent = decPart;
  block.dec.classList.toggle("hidden", !hasDecimal);
  block.unit.textContent = unitText;
  block.unit.classList.toggle("hidden", !unitText);
  block.tail.classList.toggle("hidden", !hasDecimal && !unitText);
}

export function syncTitlesPreview(els, state) {
  syncLine(els.preview.title1, state.title1);
  syncLine(els.preview.title2, state.title2);
  syncLine(els.preview.title3, state.title3);
}

export function syncPricePreview(els, state) {
  syncPriceBlock(els.preview.price, state.price, state.unit);
}

export function syncWholesalePreview(els, state) {
  const show = Boolean(state.showWholesale);
  els.labelCard.classList.toggle("has-wholesale", show);
  els.preview.wholesaleBadge.classList.toggle("hidden", !show);
  els.inputs.wholesaleFields.classList.toggle("hidden", !show);
  syncPriceBlock(els.preview.wholesale, state.wholesalePrice, state.wholesaleUnit);
}

export function syncTemplatePreview(els, state) {
  els.labelCard.classList.toggle("vertical", state.template === "vertical");
  els.buttons.templates.forEach((btn) => {
    const active = btn.dataset.template === state.template;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
}

export function syncRotationPreview(els, state) {
  const isVertical = state.template === "vertical";
  const btn = els.buttons.rotatePreview;
  btn.classList.toggle("hidden", !isVertical);
  btn.classList.toggle("active", state.rotated);
  btn.setAttribute("aria-pressed", String(state.rotated));
  btn.textContent = state.rotated ? "还原竖版" : "横放预览 (-90°)";
  els.labelRotator.classList.toggle("rotated", state.rotated);
}

export function syncDimensionPreview(els, state) {
  const { scale, ratio } = computePreviewMetrics(state, els.stage.clientWidth, els.stage.clientHeight);

  els.labelRotator.style.setProperty("--label-w-mm", state.widthMm);
  els.labelRotator.style.setProperty("--label-h-mm", state.heightMm);
  els.labelRotator.style.setProperty("--scale", scale.toFixed(3));
  els.labelRotator.style.setProperty("--ratio", ratio.toFixed(4));

  els.buttons.presets.forEach((btn) => {
    const match = Number(btn.dataset.w) === state.widthMm && Number(btn.dataset.h) === state.heightMm;
    btn.classList.toggle("active", match);
    btn.setAttribute("aria-pressed", String(match));
  });
}

export function syncAllPreview(els, state) {
  syncTemplatePreview(els, state);
  syncRotationPreview(els, state);
  syncTitlesPreview(els, state);
  syncPricePreview(els, state);
  syncWholesalePreview(els, state);
  syncDimensionPreview(els, state);
}
