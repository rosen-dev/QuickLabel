export type TemplateType = "horizontal" | "vertical" | "promo";
export type SizePresetKey = "sm" | "md" | "lg";

export interface LabelDimensions {
  widthMm: number;
  heightMm: number;
}

export interface LabelContentDefaults {
  title1: string;
  title2: string;
  title3: string;
  price: string;
  unit: string;
  wholesalePrice: string;
  wholesaleUnit: string;
  imageSrc: string;
}

export interface LabelState extends LabelContentDefaults {
  template: TemplateType;
  isPrintView: boolean;
  presetKey: SizePresetKey;
  showWholesale: boolean;
}

export interface SizePresetMeta {
  key: SizePresetKey;
  label: string;
}

export interface TemplateConfig {
  key: TemplateType;
  label: string;
  orientationLabel: string;
  supportsPrintRotation: boolean;
  presets: Record<SizePresetKey, LabelDimensions>;
  defaults: LabelContentDefaults;
}
