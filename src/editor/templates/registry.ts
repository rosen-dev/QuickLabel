import type {
  LabelDimensions,
  LabelState,
  SizePresetKey,
  SizePresetMeta,
  TemplateConfig,
  TemplateType
} from "../types";

export const SIZE_PRESET_OPTIONS: SizePresetMeta[] = [
  { key: "sm", label: "小号" },
  { key: "md", label: "标准" },
  { key: "lg", label: "大号" }
];

const STANDARD_PRESET_SIZES: Record<SizePresetKey, LabelDimensions> = {
  sm: { widthMm: 72, heightMm: 48 },
  md: { widthMm: 90, heightMm: 60 },
  lg: { widthMm: 120, heightMm: 80 }
};

const PROMO_PRESET_SIZES: Record<SizePresetKey, LabelDimensions> = {
  sm: { widthMm: 72, heightMm: 36 },
  md: { widthMm: 90, heightMm: 45 },
  lg: { widthMm: 120, heightMm: 60 }
};

export const TEMPLATE_CONFIGS: Record<TemplateType, TemplateConfig> = {
  horizontal: {
    key: "horizontal",
    label: "横版包装",
    orientationLabel: "横版贴纸",
    supportsPrintRotation: false,
    presets: STANDARD_PRESET_SIZES,
    defaults: {
      title1: "湾仔码头",
      title2: "玉米蔬菜猪肉水饺",
      title3: "1.32千克 66只装",
      price: "19.9",
      unit: "/袋",
      wholesalePrice: "16.9",
      wholesaleUnit: "/袋",
      imageSrc: "/assets/sample-dumpling.png"
    }
  },
  vertical: {
    key: "vertical",
    label: "竖版包装",
    orientationLabel: "竖版 · 竖向张贴视角",
    supportsPrintRotation: true,
    presets: STANDARD_PRESET_SIZES,
    defaults: {
      title1: "五丰",
      title2: "芝士牛肉卷",
      title3: "微波即食 120g",
      price: "12.9",
      unit: "/盒",
      wholesalePrice: "10.9",
      wholesaleUnit: "/盒",
      imageSrc: "/assets/sample-beef-roll.png"
    }
  },
  promo: {
    key: "promo",
    label: "红底促销",
    orientationLabel: "红底促销 · 横版贴纸",
    supportsPrintRotation: false,
    presets: PROMO_PRESET_SIZES,
    defaults: {
      title1: "蒙牛",
      title2: "老冰棍棒冰",
      title3: "",
      price: "5.0",
      unit: "¥",
      wholesalePrice: "2.8",
      wholesaleUnit: "¥",
      imageSrc: "/assets/sample-popsicle.png"
    }
  }
};

export const TEMPLATE_LIST: TemplateConfig[] = [
  TEMPLATE_CONFIGS.horizontal,
  TEMPLATE_CONFIGS.vertical,
  TEMPLATE_CONFIGS.promo
];

export function createInitialState(): LabelState {
  return {
    template: "horizontal",
    isPrintView: false,
    presetKey: "md",
    showWholesale: true,
    ...TEMPLATE_CONFIGS.horizontal.defaults
  };
}
