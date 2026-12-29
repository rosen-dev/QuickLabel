export const ASPECT_RATIO = 3 / 2;

export const BASE_LABEL_MM = {
  width: 90,
  height: 60
};

export const DIM_LIMITS = {
  width: { min: 40, max: 200, default: 90 },
  height: { min: 30, max: 150, default: 60 }
};

export const PREVIEW_SCALE = {
  maxScale: 6.2,
  refMm: 120,
  minAvailW: 240,
  minAvailH: 200,
  stagePadding: 72
};

export const MM_TO_INCH = 25.4;
export const EXPORT_DPI = 300;

export const THEME = {
  primary: "#183084",
  wholesale: "#c82333",
  fontCn: '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif',
  fontNum: '"DIN Alternate", "Bahnschrift", "Arial Black", "Helvetica Neue", "Microsoft YaHei", sans-serif'
};

export const TEMPLATE_DEFAULTS = {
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
