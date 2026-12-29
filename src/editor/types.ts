export type TemplateType = "horizontal" | "vertical" | "promo";
export type SizePresetKey = "sm" | "md" | "lg";

export interface LabelState {
  template: TemplateType;
  isPrintView: boolean;
  presetKey: SizePresetKey;
  title1: string;
  title2: string;
  title3: string;
  price: string;
  unit: string;
  showWholesale: boolean;
  wholesalePrice: string;
  wholesaleUnit: string;
  widthMm: number;
  heightMm: number;
  imageSrc: string;
}

export interface SizePresetMeta {
  key: SizePresetKey;
  label: string;
}

export const SIZE_PRESET_OPTIONS: SizePresetMeta[] = [
  { key: "sm", label: "小号" },
  { key: "md", label: "标准" },
  { key: "lg", label: "大号" }
];

export const STANDARD_PRESET_SIZES: Record<SizePresetKey, { widthMm: number; heightMm: number }> = {
  sm: { widthMm: 72, heightMm: 48 },
  md: { widthMm: 90, heightMm: 60 },
  lg: { widthMm: 120, heightMm: 80 }
};

export const PROMO_PRESET_SIZES: Record<SizePresetKey, { widthMm: number; heightMm: number }> = {
  sm: { widthMm: 72, heightMm: 36 },
  md: { widthMm: 90, heightMm: 45 },
  lg: { widthMm: 120, heightMm: 60 }
};

export const TEMPLATE_DEFAULTS: Record<
  TemplateType,
  Pick<LabelState, "title1" | "title2" | "title3" | "price" | "unit" | "wholesalePrice" | "wholesaleUnit" | "imageSrc">
> = {
  horizontal: {
    title1: "湾仔码头",
    title2: "玉米蔬菜猪肉水饺",
    title3: "1.32千克 66只装",
    price: "19.9",
    unit: "/袋",
    wholesalePrice: "16.9",
    wholesaleUnit: "/袋",
    imageSrc: "/assets/sample-dumpling.png"
  },
  vertical: {
    title1: "五丰",
    title2: "芝士牛肉卷",
    title3: "微波即食 120g",
    price: "12.9",
    unit: "/盒",
    wholesalePrice: "10.9",
    wholesaleUnit: "/盒",
    imageSrc: "/assets/sample-beef-roll.png"
  },
  promo: {
    title1: "蒙牛",
    title2: "老冰棍棒冰",
    title3: "",
    price: "5.0",
    unit: "¥",
    wholesalePrice: "2.8",
    wholesaleUnit: "¥",
    imageSrc: "/assets/sample-popsicle.png"
  }
};

export function createInitialState(): LabelState {
  return {
    template: "horizontal",
    isPrintView: false,
    presetKey: "md",
    ...TEMPLATE_DEFAULTS.horizontal,
    showWholesale: true,
    ...STANDARD_PRESET_SIZES.md
  };
}
