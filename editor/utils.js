import { ASPECT_RATIO, BASE_LABEL_MM, DIM_LIMITS, PREVIEW_SCALE } from "./config.js";

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function splitPrice(rawPrice) {
  const raw = String(rawPrice ?? "").replace(/[^\d.]/g, "");
  const dotIndex = raw.indexOf(".");
  if (dotIndex === -1) {
    return { intPart: raw || "0", decPart: "" };
  }
  const intPart = raw.slice(0, dotIndex) || "0";
  const decRaw = raw.slice(dotIndex + 1).replace(/\./g, "");
  return { intPart, decPart: decRaw.slice(0, 2) };
}

function sanitizeDimension(value, { min, max, default: fallback }) {
  const rounded = Math.round(Number(value));
  if (!Number.isFinite(rounded) || rounded <= 0) return fallback;
  return clamp(rounded, min, max);
}

export function clampDimensions(width, height) {
  return {
    widthMm: sanitizeDimension(width, DIM_LIMITS.width),
    heightMm: sanitizeDimension(height, DIM_LIMITS.height)
  };
}

const LOCKED_WIDTH_MIN = Math.max(DIM_LIMITS.width.min, Math.ceil(DIM_LIMITS.height.min * ASPECT_RATIO));
const LOCKED_WIDTH_MAX = Math.min(DIM_LIMITS.width.max, Math.floor(DIM_LIMITS.height.max * ASPECT_RATIO));
const LOCKED_HEIGHT_MIN = Math.max(DIM_LIMITS.height.min, Math.ceil(DIM_LIMITS.width.min / ASPECT_RATIO));
const LOCKED_HEIGHT_MAX = Math.min(DIM_LIMITS.height.max, Math.floor(DIM_LIMITS.width.max / ASPECT_RATIO));

export function resolveLockedDimensions(axis, rawValue, { clampInput = false } = {}) {
  const parsed = Number(rawValue);
  if (!clampInput && (!Number.isFinite(parsed) || parsed <= 0)) {
    return null;
  }

  if (axis === "width") {
    const baseW = Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : DIM_LIMITS.width.default;
    const widthMm = clampInput ? clamp(baseW, LOCKED_WIDTH_MIN, LOCKED_WIDTH_MAX) : baseW;
    const heightMm = clamp(Math.round(widthMm / ASPECT_RATIO), DIM_LIMITS.height.min, DIM_LIMITS.height.max);
    return { widthMm, heightMm };
  }

  const baseH = Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : DIM_LIMITS.height.default;
  const heightMm = clampInput ? clamp(baseH, LOCKED_HEIGHT_MIN, LOCKED_HEIGHT_MAX) : baseH;
  const widthMm = clamp(Math.round(heightMm * ASPECT_RATIO), DIM_LIMITS.width.min, DIM_LIMITS.width.max);
  return { widthMm, heightMm };
}

export function getOutputDimensions({ template, rotated, widthMm, heightMm }) {
  const isPortrait = template === "vertical" && !rotated;
  return {
    widthMm: isPortrait ? heightMm : widthMm,
    heightMm: isPortrait ? widthMm : heightMm
  };
}

export function computePreviewMetrics(state, stageWidth, stageHeight) {
  const { widthMm: visualW, heightMm: visualH } = getOutputDimensions(state);
  const availW = Math.max(PREVIEW_SCALE.minAvailW, stageWidth - PREVIEW_SCALE.stagePadding);
  const availH = Math.max(PREVIEW_SCALE.minAvailH, stageHeight - PREVIEW_SCALE.stagePadding);
  const baseScale = Math.min(
    PREVIEW_SCALE.maxScale,
    availW / PREVIEW_SCALE.refMm,
    availH / PREVIEW_SCALE.refMm
  );
  const scale = Math.min(baseScale, availW / visualW, availH / visualH);
  const ratio = Math.min(state.widthMm / BASE_LABEL_MM.width, state.heightMm / BASE_LABEL_MM.height);
  return { scale, ratio };
}
