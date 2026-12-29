import { domToCanvas } from "modern-screenshot";
import type { TemplateType } from "./types";

const MM_TO_INCH = 25.4;

function resizeCanvasExact(source: HTMLCanvasElement, targetW: number, targetH: number): HTMLCanvasElement {
  if (source.width === targetW && source.height === targetH) return source;
  const out = document.createElement("canvas");
  out.width = targetW;
  out.height = targetH;
  const ctx = out.getContext("2d");
  if (!ctx) return source;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, targetW, targetH);
  return out;
}

function rotateCanvasMinus90(source: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = source.height;
  out.height = source.width;
  const ctx = out.getContext("2d");
  if (!ctx) return source;
  ctx.translate(0, out.height);
  ctx.rotate(-Math.PI / 2);
  ctx.drawImage(source, 0, 0);
  return out;
}

export async function captureLabelToCanvas(
  element: HTMLElement,
  options: {
    template: TemplateType;
    widthMm: number;
    heightMm: number;
    rotateMinus90: boolean;
    dpi: number;
  }
): Promise<HTMLCanvasElement> {
  const naturalW = options.template === "vertical" ? options.heightMm : options.widthMm;
  const naturalH = options.template === "vertical" ? options.widthMm : options.heightMm;
  const targetW = Math.round((naturalW / MM_TO_INCH) * options.dpi);
  const targetH = Math.round((naturalH / MM_TO_INCH) * options.dpi);

  const elW = element.offsetWidth || 1;
  const elH = element.offsetHeight || 1;
  const captureScale = Math.max(1, targetW / elW);

  const rawCanvas = await domToCanvas(element, {
    width: elW,
    height: elH,
    scale: captureScale,
    backgroundColor: null
  });

  const normalized = resizeCanvasExact(rawCanvas, targetW, targetH);
  return options.rotateMinus90 ? rotateCanvasMinus90(normalized) : normalized;
}
