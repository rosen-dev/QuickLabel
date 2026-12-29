import {
  PROMO_PRESET_SIZES,
  STANDARD_PRESET_SIZES,
  type LabelState,
  type SizePresetKey,
  type TemplateType
} from "./types";

export function splitPrice(rawPrice: string): { intPart: string; decPart: string } {
  const raw = String(rawPrice || "").replace(/[^\d.]/g, "");
  const parts = raw.split(".");
  const intPart = parts[0] || "0";
  const decPart = parts.length > 1 && parts[1].length > 0 ? parts[1].slice(0, 2) : "";
  return { intPart, decPart };
}

export function getPresetSize(
  template: TemplateType,
  presetKey: SizePresetKey
): { widthMm: number; heightMm: number } {
  return template === "promo" ? PROMO_PRESET_SIZES[presetKey] : STANDARD_PRESET_SIZES[presetKey];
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

export function getLabelUnitRatio(
  state: Pick<LabelState, "template" | "widthMm" | "heightMm">
): number {
  const base = state.template === "promo" ? PROMO_PRESET_SIZES.md : STANDARD_PRESET_SIZES.md;
  return Math.min(state.widthMm / base.widthMm, state.heightMm / base.heightMm);
}
