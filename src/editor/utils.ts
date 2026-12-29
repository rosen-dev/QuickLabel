import { TEMPLATE_CONFIGS } from "./templates/registry";
import type { LabelDimensions, LabelState, SizePresetKey, TemplateType } from "./types";

export function splitPrice(rawPrice: string): { intPart: string; decPart: string } {
  const raw = String(rawPrice || "").replace(/[^\d.]/g, "");
  const parts = raw.split(".");
  const intPart = parts[0] || "0";
  const decPart = parts.length > 1 && parts[1].length > 0 ? parts[1].slice(0, 2) : "";
  return { intPart, decPart };
}

export function getPresetSize(template: TemplateType, presetKey: SizePresetKey): LabelDimensions {
  return TEMPLATE_CONFIGS[template].presets[presetKey];
}

export function getNaturalSize(template: TemplateType, presetKey: SizePresetKey): LabelDimensions {
  const { widthMm, heightMm } = getPresetSize(template, presetKey);
  if (TEMPLATE_CONFIGS[template].supportsPrintRotation) {
    return { widthMm: heightMm, heightMm: widthMm };
  }
  return { widthMm, heightMm };
}

export function getDisplaySize(
  state: Pick<LabelState, "template" | "presetKey" | "isPrintView">
): LabelDimensions {
  const { widthMm, heightMm } = getPresetSize(state.template, state.presetKey);
  const isPortrait = TEMPLATE_CONFIGS[state.template].supportsPrintRotation && !state.isPrintView;
  return isPortrait ? { widthMm: heightMm, heightMm: widthMm } : { widthMm, heightMm };
}

export function getLabelUnitRatio(
  state: Pick<LabelState, "template" | "presetKey">
): number {
  const { presets } = TEMPLATE_CONFIGS[state.template];
  const current = presets[state.presetKey];
  const base = presets.md;
  return Math.min(current.widthMm / base.widthMm, current.heightMm / base.heightMm);
}
