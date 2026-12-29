import { EXPORT_DPI } from "./config.js";
import { renderHorizontalCanvas, renderVerticalCanvas } from "./render/layouts.js";
import { rotateCanvasMinus90 } from "./render/primitives.js";

export { splitPrice } from "./utils.js";

export function renderLabelToCanvas(state, dpi = EXPORT_DPI) {
  const canvas = state.template === "vertical"
    ? renderVerticalCanvas(state, dpi)
    : renderHorizontalCanvas(state, dpi);
  return state.rotated ? rotateCanvasMinus90(canvas) : canvas;
}
