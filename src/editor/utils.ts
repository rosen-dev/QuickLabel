import { ASPECT_RATIO, LOCKED_SIZE_BOUNDS, SIZE_BOUNDS, type LabelState } from "./types";

export function clampInt(value: number, min: number, max: number, fallback: number): number {
  const num = Math.round(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

export function splitPrice(rawPrice: string): { intPart: string; decPart: string } {
  const raw = String(rawPrice || "").replace(/[^\d.]/g, "");
  const parts = raw.split(".");
  const intPart = parts[0] || "0";
  const decPart = parts.length > 1 && parts[1].length > 0 ? parts[1].slice(0, 2) : "";
  return { intPart, decPart };
}

export function getDisplaySize(
  state: Pick<LabelState, "template" | "isPrintView" | "widthMm" | "heightMm">
): { widthMm: number; heightMm: number } {
  const isPortrait = state.template === "vertical" && !state.isPrintView;
  return {
    widthMm: isPortrait ? state.heightMm : state.widthMm,
    heightMm: isPortrait ? state.widthMm : state.heightMm
  };
}

export function getSizeBounds(lockRatio: boolean) {
  return lockRatio ? LOCKED_SIZE_BOUNDS : SIZE_BOUNDS;
}

export function clampDimensions(widthMm: number, heightMm: number): { widthMm: number; heightMm: number } {
  return {
    widthMm: clampInt(widthMm, SIZE_BOUNDS.width.min, SIZE_BOUNDS.width.max, SIZE_BOUNDS.width.default),
    heightMm: clampInt(heightMm, SIZE_BOUNDS.height.min, SIZE_BOUNDS.height.max, SIZE_BOUNDS.height.default)
  };
}

export function resolveLockedSize(
  axis: "width" | "height",
  rawValue: number
): { widthMm: number; heightMm: number } {
  if (axis === "width") {
    const widthMm = clampInt(
      rawValue,
      LOCKED_SIZE_BOUNDS.width.min,
      LOCKED_SIZE_BOUNDS.width.max,
      SIZE_BOUNDS.width.default
    );
    const heightMm = clampInt(
      Math.round(widthMm / ASPECT_RATIO),
      LOCKED_SIZE_BOUNDS.height.min,
      LOCKED_SIZE_BOUNDS.height.max,
      SIZE_BOUNDS.height.default
    );
    return { widthMm, heightMm };
  }

  const heightMm = clampInt(
    rawValue,
    LOCKED_SIZE_BOUNDS.height.min,
    LOCKED_SIZE_BOUNDS.height.max,
    SIZE_BOUNDS.height.default
  );
  const widthMm = clampInt(
    Math.round(heightMm * ASPECT_RATIO),
    LOCKED_SIZE_BOUNDS.width.min,
    LOCKED_SIZE_BOUNDS.width.max,
    SIZE_BOUNDS.width.default
  );
  return { widthMm, heightMm };
}
