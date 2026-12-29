export type TemplateType = "horizontal" | "vertical";

export interface LabelState {
  template: TemplateType;
  isPrintView: boolean;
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
  lockRatio: boolean;
  imageSrc: string;
}

export interface SizePreset {
  key: string;
  label: string;
  widthMm: number;
  heightMm: number;
}

export const ASPECT_RATIO = 3 / 2;

export const SIZE_BOUNDS = {
  width: { min: 40, max: 200, default: 90 },
  height: { min: 30, max: 150, default: 60 }
} as const;

export const LOCKED_SIZE_BOUNDS = {
  width: {
    min: Math.max(SIZE_BOUNDS.width.min, Math.ceil(SIZE_BOUNDS.height.min * ASPECT_RATIO)),
    max: Math.min(SIZE_BOUNDS.width.max, Math.floor(SIZE_BOUNDS.height.max * ASPECT_RATIO))
  },
  height: {
    min: Math.max(SIZE_BOUNDS.height.min, Math.ceil(SIZE_BOUNDS.width.min / ASPECT_RATIO)),
    max: Math.min(SIZE_BOUNDS.height.max, Math.floor(SIZE_BOUNDS.width.max / ASPECT_RATIO))
  }
} as const;

export const SIZE_PRESETS: SizePreset[] = [
  { key: "sm", label: "小号", widthMm: 75, heightMm: 50 },
  { key: "md", label: "标准", widthMm: 90, heightMm: 60 },
  { key: "lg", label: "大号", widthMm: 120, heightMm: 80 }
];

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
  }
};

export function createInitialState(): LabelState {
  return {
    template: "horizontal",
    isPrintView: false,
    ...TEMPLATE_DEFAULTS.horizontal,
    showWholesale: true,
    widthMm: SIZE_BOUNDS.width.default,
    heightMm: SIZE_BOUNDS.height.default,
    lockRatio: true
  };
}
