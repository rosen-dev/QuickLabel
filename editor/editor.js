import { trimImageMargins } from "./image-trim.js";
import { renderLabelToCanvas } from "./render-label.js";
import { exportLabels, triggerDownload } from "../export/index.js";

const ASPECT_RATIO = 3 / 2;

const TEMPLATE_DEFAULTS = {
  horizontal: {
    title1: "湾仔码头",
    title2: "玉米蔬菜猪肉水饺",
    title3: "1.32千克 66只装",
    price: "19.9",
    unit: "/袋",
    wholesalePrice: "16.9",
    wholesaleUnit: "/袋",
    imageSrc: "./assets/sample-dumpling.png"
  },
  vertical: {
    title1: "五丰",
    title2: "芝士牛肉卷",
    title3: "微波即食 120g",
    price: "12.9",
    unit: "/盒",
    wholesalePrice: "10.9",
    wholesaleUnit: "/盒",
    imageSrc: "./assets/sample-beef-roll.png"
  }
};

const labelRotator = document.getElementById("labelRotator");
const labelCard = document.getElementById("labelCard");
const stage = document.getElementById("stage");

const previewTitle1 = document.getElementById("previewTitle1");
const previewTitle2 = document.getElementById("previewTitle2");
const previewTitle3 = document.getElementById("previewTitle3");
const previewInt = document.getElementById("previewInt");
const previewDot = document.getElementById("previewDot");
const previewDec = document.getElementById("previewDec");
const previewUnit = document.getElementById("previewUnit");
const wholesaleBadge = document.getElementById("wholesaleBadge");
const previewWholesaleInt = document.getElementById("previewWholesaleInt");
const previewWholesaleDot = document.getElementById("previewWholesaleDot");
const previewWholesaleDec = document.getElementById("previewWholesaleDec");
const previewWholesaleUnit = document.getElementById("previewWholesaleUnit");
const previewImage = document.getElementById("previewImage");

const inputTitle1 = document.getElementById("inputTitle1");
const inputTitle2 = document.getElementById("inputTitle2");
const inputTitle3 = document.getElementById("inputTitle3");
const inputPrice = document.getElementById("inputPrice");
const inputUnit = document.getElementById("inputUnit");
const toggleWholesale = document.getElementById("toggleWholesale");
const wholesaleFields = document.getElementById("wholesaleFields");
const inputWholesalePrice = document.getElementById("inputWholesalePrice");
const inputWholesaleUnit = document.getElementById("inputWholesaleUnit");
const inputWidth = document.getElementById("inputWidth");
const inputHeight = document.getElementById("inputHeight");
const lockRatio = document.getElementById("lockRatio");
const templateButtons = Array.from(document.querySelectorAll(".template-btn"));
const presetButtons = Array.from(document.querySelectorAll(".preset-btn"));
const rotatePreviewBtn = document.getElementById("rotatePreviewBtn");
const exportPdfBtn = document.getElementById("exportPdfBtn");
const exportPngBtn = document.getElementById("exportPngBtn");

let currentTemplate = "horizontal";
let isPrintView = false;

function getState() {
  return {
    template: currentTemplate,
    rotated: currentTemplate === "vertical" && isPrintView,
    title1: inputTitle1.value,
    title2: inputTitle2.value,
    title3: inputTitle3.value,
    price: inputPrice.value,
    unit: inputUnit.value,
    showWholesale: toggleWholesale.checked,
    wholesalePrice: inputWholesalePrice.value,
    wholesaleUnit: inputWholesaleUnit.value,
    widthMm: Math.max(40, Math.min(200, Math.round(Number(inputWidth.value)) || 90)),
    heightMm: Math.max(30, Math.min(150, Math.round(Number(inputHeight.value)) || 60)),
    image: previewImage
  };
}

function setPreviewLine(el, value) {
  const text = value.trim();
  el.textContent = text;
  el.style.display = text ? "block" : "none";
}

function updateText() {
  setPreviewLine(previewTitle1, inputTitle1.value);
  setPreviewLine(previewTitle2, inputTitle2.value);
  setPreviewLine(previewTitle3, inputTitle3.value);
  previewUnit.textContent = inputUnit.value.trim();
}

function updatePrice() {
  const raw = inputPrice.value.replace(/[^\d.]/g, "");
  const parts = raw.split(".");
  const intPart = parts[0] || "0";
  const hasDecimal = parts.length > 1 && parts[1].length > 0;
  const decPart = hasDecimal ? parts[1].slice(0, 2) : "";

  previewInt.textContent = intPart;
  if (hasDecimal) {
    previewDot.style.display = "inline-block";
    previewDec.textContent = decPart;
    previewDec.style.display = "block";
  } else {
    previewDot.style.display = "none";
    previewDec.textContent = "";
    previewDec.style.display = "none";
  }
}

function updateWholesale() {
  const show = toggleWholesale.checked;
  labelCard.classList.toggle("has-wholesale", show);
  wholesaleBadge.classList.toggle("hidden", !show);
  wholesaleFields.classList.toggle("hidden", !show);

  const raw = inputWholesalePrice.value.replace(/[^\d.]/g, "");
  const parts = raw.split(".");
  const intPart = parts[0] || "0";
  const hasDecimal = parts.length > 1 && parts[1].length > 0;
  const decPart = hasDecimal ? parts[1].slice(0, 2) : "";

  previewWholesaleInt.textContent = intPart;
  if (hasDecimal) {
    previewWholesaleDot.style.display = "inline-block";
    previewWholesaleDec.textContent = decPart;
    previewWholesaleDec.style.display = "block";
  } else {
    previewWholesaleDot.style.display = "none";
    previewWholesaleDec.textContent = "";
    previewWholesaleDec.style.display = "none";
  }

  previewWholesaleUnit.textContent = inputWholesaleUnit.value.trim();
}

function syncPresetActive(w, h) {
  presetButtons.forEach((btn) => {
    const match = Number(btn.dataset.w) === w && Number(btn.dataset.h) === h;
    btn.classList.toggle("active", match);
  });
}

function applyDimensions(w, h) {
  const safeW = Math.max(40, Math.min(200, Math.round(w) || 90));
  const safeH = Math.max(30, Math.min(150, Math.round(h) || 60));

  labelCard.style.setProperty("--label-w-mm", safeW);
  labelCard.style.setProperty("--label-h-mm", safeH);

  const visualW = currentTemplate === "vertical" && !isPrintView ? safeH : safeW;
  const visualH = currentTemplate === "vertical" && !isPrintView ? safeW : safeH;

  const availW = Math.max(240, stage.clientWidth - 72);
  const availH = Math.max(200, stage.clientHeight - 72);
  const baseScale = Math.min(6.2, availW / 120, availH / 120);
  const scale = Math.min(baseScale, availW / visualW, availH / visualH);
  const ratio = Math.min(safeW / 90, safeH / 60);
  labelCard.style.setProperty("--scale", scale.toFixed(3));
  labelCard.style.setProperty("--ratio", ratio.toFixed(4));

  syncPresetActive(safeW, safeH);
}

function autoTrimPreviewImage() {
  if (previewImage.dataset.trimmed === "true") return;
  const trimmedUrl = trimImageMargins(previewImage);
  if (trimmedUrl) {
    previewImage.dataset.trimmed = "true";
    previewImage.src = trimmedUrl;
  }
}

function syncRotationUI() {
  const showRotate = currentTemplate === "vertical";
  rotatePreviewBtn.classList.toggle("hidden", !showRotate);
  const rotateCss = currentTemplate === "vertical" && isPrintView;
  labelRotator.classList.toggle("rotated", rotateCss);
  rotatePreviewBtn.classList.toggle("active", isPrintView);
  rotatePreviewBtn.textContent = isPrintView ? "还原竖版" : "横放预览 (-90°)";
}

function setTemplate(template) {
  if (currentTemplate === template) return;
  currentTemplate = template;
  isPrintView = false;
  labelCard.classList.toggle("vertical", template === "vertical");
  templateButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.template === template);
  });

  const defaults = TEMPLATE_DEFAULTS[template];
  inputTitle1.value = defaults.title1;
  inputTitle2.value = defaults.title2;
  inputTitle3.value = defaults.title3;
  inputPrice.value = defaults.price;
  inputUnit.value = defaults.unit;
  inputWholesalePrice.value = defaults.wholesalePrice;
  inputWholesaleUnit.value = defaults.wholesaleUnit;

  previewImage.dataset.trimmed = "false";
  previewImage.src = defaults.imageSrc;
  if (previewImage.complete) {
    autoTrimPreviewImage();
  } else {
    previewImage.addEventListener("load", autoTrimPreviewImage, { once: true });
  }

  syncRotationUI();
  updateText();
  updatePrice();
  updateWholesale();
  applyDimensions(Number(inputWidth.value), Number(inputHeight.value));
}

function toggleRotation() {
  if (currentTemplate !== "vertical") return;
  isPrintView = !isPrintView;
  syncRotationUI();
  applyDimensions(Number(inputWidth.value), Number(inputHeight.value));
}

async function handleExport(format) {
  const state = getState();
  const outWidthMm = state.template === "vertical" && !state.rotated ? state.heightMm : state.widthMm;
  const outHeightMm = state.template === "vertical" && !state.rotated ? state.widthMm : state.heightMm;
  const baseTitle = state.title1.trim() || state.title2.trim() || "label";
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
    { format, dpi: 300, filename: id }
  );
  triggerDownload(result.blob, result.filename);
}

templateButtons.forEach((btn) => {
  btn.addEventListener("click", () => setTemplate(btn.dataset.template));
});

presetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const w = Number(btn.dataset.w);
    const h = Number(btn.dataset.h);
    inputWidth.value = w;
    inputHeight.value = h;
    applyDimensions(w, h);
  });
});

inputWidth.addEventListener("input", () => {
  const w = Number(inputWidth.value);
  if (!w) return;
  if (lockRatio.checked) {
    const h = Math.round(w / ASPECT_RATIO);
    inputHeight.value = h;
    applyDimensions(w, h);
  } else {
    applyDimensions(w, Number(inputHeight.value));
  }
});

inputHeight.addEventListener("input", () => {
  const h = Number(inputHeight.value);
  if (!h) return;
  if (lockRatio.checked) {
    const w = Math.round(h * ASPECT_RATIO);
    inputWidth.value = w;
    applyDimensions(w, h);
  } else {
    applyDimensions(Number(inputWidth.value), h);
  }
});

inputTitle1.addEventListener("input", updateText);
inputTitle2.addEventListener("input", updateText);
inputTitle3.addEventListener("input", updateText);
inputUnit.addEventListener("input", updateText);
inputPrice.addEventListener("input", updatePrice);
toggleWholesale.addEventListener("change", updateWholesale);
inputWholesalePrice.addEventListener("input", updateWholesale);
inputWholesaleUnit.addEventListener("input", updateWholesale);
rotatePreviewBtn.addEventListener("click", toggleRotation);
exportPdfBtn.addEventListener("click", () => handleExport("pdf"));
exportPngBtn.addEventListener("click", () => handleExport("png"));
window.addEventListener("resize", () => applyDimensions(Number(inputWidth.value), Number(inputHeight.value)));

syncRotationUI();
updateText();
updatePrice();
updateWholesale();
applyDimensions(90, 60);
if (previewImage.complete) {
  autoTrimPreviewImage();
} else {
  previewImage.addEventListener("load", autoTrimPreviewImage, { once: true });
}
