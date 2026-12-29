import { EXPORT_DPI, TEMPLATE_DEFAULTS } from "./config.js";
import { getEditorElements } from "./dom.js";
import { loadTrimmedImageUrl, waitForImageElement } from "./image-trim.js";
import {
  syncAllPreview,
  syncDimensionPreview,
  syncPricePreview,
  syncRotationPreview,
  syncTitlesPreview,
  syncWholesalePreview
} from "./preview.js";
import { renderLabelToCanvas } from "./render-label.js";
import { clampDimensions, getOutputDimensions, resolveLockedDimensions } from "./utils.js";
import { exportLabels, triggerDownload } from "../export/index.js";

const els = getEditorElements();

let currentTemplate = "horizontal";
let isPrintView = false;
let isExporting = false;
let imageRequestId = 0;
let imageReadyPromise = Promise.resolve();

function getState() {
  const { widthMm, heightMm } = clampDimensions(els.inputs.width.value, els.inputs.height.value);
  return {
    template: currentTemplate,
    rotated: currentTemplate === "vertical" && isPrintView,
    title1: els.inputs.title1.value,
    title2: els.inputs.title2.value,
    title3: els.inputs.title3.value,
    price: els.inputs.price.value,
    unit: els.inputs.unit.value,
    showWholesale: els.inputs.toggleWholesale.checked,
    wholesalePrice: els.inputs.wholesalePrice.value,
    wholesaleUnit: els.inputs.wholesaleUnit.value,
    widthMm,
    heightMm,
    image: els.preview.image
  };
}

function loadPreviewImage(src) {
  const reqId = ++imageRequestId;
  const imgEl = els.preview.image;
  if (imgEl.getAttribute("src") !== src) {
    imgEl.src = src;
  }

  imageReadyPromise = loadTrimmedImageUrl(src)
    .then((trimmedUrl) => {
      if (reqId !== imageRequestId) return;
      if (trimmedUrl && imgEl.src !== trimmedUrl && trimmedUrl !== src) {
        imgEl.src = trimmedUrl;
      }
      return waitForImageElement(imgEl);
    })
    .catch((err) => {
      if (reqId !== imageRequestId) return;
      console.warn("Image trim failed, using original image:", err);
      return waitForImageElement(imgEl);
    });

  return imageReadyPromise;
}

function applyTemplateDefaults(template) {
  const defaults = TEMPLATE_DEFAULTS[template];
  els.inputs.title1.value = defaults.title1;
  els.inputs.title2.value = defaults.title2;
  els.inputs.title3.value = defaults.title3;
  els.inputs.price.value = defaults.price;
  els.inputs.unit.value = defaults.unit;
  els.inputs.wholesalePrice.value = defaults.wholesalePrice;
  els.inputs.wholesaleUnit.value = defaults.wholesaleUnit;
  loadPreviewImage(defaults.imageSrc);
}

function setTemplate(template) {
  if (!TEMPLATE_DEFAULTS[template] || currentTemplate === template) return;
  currentTemplate = template;
  isPrintView = false;
  applyTemplateDefaults(template);
  syncAllPreview(els, getState());
}

function toggleRotation() {
  if (currentTemplate !== "vertical") return;
  isPrintView = !isPrintView;
  const state = getState();
  syncRotationPreview(els, state);
  syncDimensionPreview(els, state);
}

function handleDimensionInput(axis) {
  const input = axis === "width" ? els.inputs.width : els.inputs.height;
  const pairedInput = axis === "width" ? els.inputs.height : els.inputs.width;
  const raw = Number(input.value);
  if (!Number.isFinite(raw) || raw <= 0) return;

  if (els.inputs.lockRatio.checked) {
    const resolved = resolveLockedDimensions(axis, raw, { clampInput: false });
    if (!resolved) return;
    pairedInput.value = axis === "width" ? resolved.heightMm : resolved.widthMm;
  }
  syncDimensionPreview(els, getState());
}

function handleDimensionCommit(axis) {
  let dims;
  if (els.inputs.lockRatio.checked) {
    const sourceVal = axis === "width" ? els.inputs.width.value : els.inputs.height.value;
    dims = resolveLockedDimensions(axis, sourceVal, { clampInput: true });
  } else {
    dims = clampDimensions(els.inputs.width.value, els.inputs.height.value);
  }
  els.inputs.width.value = dims.widthMm;
  els.inputs.height.value = dims.heightMm;
  syncDimensionPreview(els, getState());
}

function setExportBusy(busy) {
  isExporting = busy;
  els.buttons.exportPdf.disabled = busy;
  els.buttons.exportPng.disabled = busy;
}

async function handleExport(format) {
  if (isExporting) return;
  setExportBusy(true);
  try {
    await Promise.all([
      imageReadyPromise,
      document.fonts ? document.fonts.ready : Promise.resolve()
    ]);

    const state = getState();
    const { widthMm: outWidthMm, heightMm: outHeightMm } = getOutputDimensions(state);
    const baseTitle = state.title1.trim() || state.title2.trim() || state.title3.trim() || "label";
    const id = `${baseTitle}-${outWidthMm}x${outHeightMm}mm`;

    const result = await exportLabels(
      [
        {
          id,
          widthMm: outWidthMm,
          heightMm: outHeightMm,
          render: async (dpi) => renderLabelToCanvas(state, dpi)
        }
      ],
      { format, dpi: EXPORT_DPI, filename: id }
    );
    triggerDownload(result.blob, result.filename);
  } catch (err) {
    console.error("Label export failed:", err);
    window.alert("导出失败，请重试。");
  } finally {
    setExportBusy(false);
  }
}

function bindEvents() {
  els.buttons.templates.forEach((btn) => {
    btn.addEventListener("click", () => setTemplate(btn.dataset.template));
  });

  els.buttons.presets.forEach((btn) => {
    btn.addEventListener("click", () => {
      els.inputs.width.value = Number(btn.dataset.w);
      els.inputs.height.value = Number(btn.dataset.h);
      syncDimensionPreview(els, getState());
    });
  });

  els.inputs.width.addEventListener("input", () => handleDimensionInput("width"));
  els.inputs.height.addEventListener("input", () => handleDimensionInput("height"));
  els.inputs.width.addEventListener("change", () => handleDimensionCommit("width"));
  els.inputs.height.addEventListener("change", () => handleDimensionCommit("height"));
  els.inputs.lockRatio.addEventListener("change", () => {
    if (els.inputs.lockRatio.checked) {
      handleDimensionCommit("width");
    }
  });

  const onTitlesChange = () => syncTitlesPreview(els, getState());
  const onPriceChange = () => syncPricePreview(els, getState());
  const onWholesaleChange = () => syncWholesalePreview(els, getState());

  els.inputs.title1.addEventListener("input", onTitlesChange);
  els.inputs.title2.addEventListener("input", onTitlesChange);
  els.inputs.title3.addEventListener("input", onTitlesChange);
  els.inputs.price.addEventListener("input", onPriceChange);
  els.inputs.unit.addEventListener("input", onPriceChange);
  els.inputs.toggleWholesale.addEventListener("change", onWholesaleChange);
  els.inputs.wholesalePrice.addEventListener("input", onWholesaleChange);
  els.inputs.wholesaleUnit.addEventListener("input", onWholesaleChange);

  els.buttons.rotatePreview.addEventListener("click", toggleRotation);
  els.buttons.exportPdf.addEventListener("click", () => handleExport("pdf"));
  els.buttons.exportPng.addEventListener("click", () => handleExport("png"));

  let resizeRaf = 0;
  window.addEventListener("resize", () => {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      syncDimensionPreview(els, getState());
    });
  });
}

function init() {
  bindEvents();
  syncAllPreview(els, getState());
  loadPreviewImage(TEMPLATE_DEFAULTS[currentTemplate].imageSrc);
}

init();
