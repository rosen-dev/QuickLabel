export interface TrimOptions {
  alphaThreshold?: number;
  whiteThreshold?: number;
}

const trimmedCache = new Map<string, string | null>();

function isContentPixel(
  data: Uint8ClampedArray,
  offset: number,
  alphaThreshold: number,
  whiteThreshold: number
): boolean {
  return (
    data[offset + 3] > alphaThreshold &&
    (data[offset] < whiteThreshold ||
      data[offset + 1] < whiteThreshold ||
      data[offset + 2] < whiteThreshold)
  );
}

export function findTrimBounds(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  { alphaThreshold = 10, whiteThreshold = 248 }: TrimOptions = {}
): { x: number; y: number; width: number; height: number } | null {
  if (!width || !height) return null;

  const hasContentInRow = (y: number): boolean => {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x++) {
      if (isContentPixel(data, rowOffset + x * 4, alphaThreshold, whiteThreshold)) return true;
    }
    return false;
  };

  const hasContentInCol = (x: number, yStart: number, yEnd: number): boolean => {
    for (let y = yStart; y <= yEnd; y++) {
      if (isContentPixel(data, (y * width + x) * 4, alphaThreshold, whiteThreshold)) return true;
    }
    return false;
  };

  let minY = 0;
  while (minY < height && !hasContentInRow(minY)) minY++;
  if (minY === height) return null;

  let maxY = height - 1;
  while (maxY > minY && !hasContentInRow(maxY)) maxY--;

  let minX = 0;
  while (minX < width - 1 && !hasContentInCol(minX, minY, maxY)) minX++;

  let maxX = width - 1;
  while (maxX > minX && !hasContentInCol(maxX, minY, maxY)) maxX--;

  if (minX === 0 && minY === 0 && maxX === width - 1 && maxY === height - 1) {
    return null;
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1
  };
}

export function trimImageMargins(img: HTMLImageElement, options?: TrimOptions): string | null {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return null;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0);

  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(0, 0, w, h).data;
  } catch {
    return null;
  }

  const bounds = findTrimBounds(data, w, h, options);
  if (!bounds) return null;

  const out = document.createElement("canvas");
  out.width = bounds.width;
  out.height = bounds.height;
  const outCtx = out.getContext("2d");
  if (!outCtx) return null;

  outCtx.drawImage(
    canvas,
    bounds.x,
    bounds.y,
    bounds.width,
    bounds.height,
    0,
    0,
    bounds.width,
    bounds.height
  );
  return out.toDataURL("image/png");
}

export function hasCachedTrimmedImage(cacheKey: string): boolean {
  return trimmedCache.has(cacheKey);
}

export function getCachedTrimmedImage(cacheKey: string): string | null | undefined {
  return trimmedCache.get(cacheKey);
}

export function trimImageWithCache(
  cacheKey: string,
  img: HTMLImageElement,
  options?: TrimOptions
): string | null {
  if (trimmedCache.has(cacheKey)) {
    return trimmedCache.get(cacheKey) ?? null;
  }
  const trimmed = trimImageMargins(img, options);
  trimmedCache.set(cacheKey, trimmed);
  return trimmed;
}
