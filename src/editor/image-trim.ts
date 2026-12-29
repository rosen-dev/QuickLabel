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
  const a = data[offset + 3];
  if (a <= alphaThreshold) return false;
  return (
    data[offset] < whiteThreshold ||
    data[offset + 1] < whiteThreshold ||
    data[offset + 2] < whiteThreshold
  );
}

export function findTrimBounds(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  { alphaThreshold = 10, whiteThreshold = 248 }: TrimOptions = {}
): { x: number; y: number; width: number; height: number } | null {
  if (!width || !height) return null;

  let minY = -1;
  topScan: for (let y = 0; y < height; y++) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x++) {
      if (isContentPixel(data, rowOffset + x * 4, alphaThreshold, whiteThreshold)) {
        minY = y;
        break topScan;
      }
    }
  }
  if (minY === -1) return null;

  let maxY = minY;
  bottomScan: for (let y = height - 1; y >= minY; y--) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x++) {
      if (isContentPixel(data, rowOffset + x * 4, alphaThreshold, whiteThreshold)) {
        maxY = y;
        break bottomScan;
      }
    }
  }

  let minX = width - 1;
  leftScan: for (let x = 0; x < width; x++) {
    for (let y = minY; y <= maxY; y++) {
      if (isContentPixel(data, (y * width + x) * 4, alphaThreshold, whiteThreshold)) {
        minX = x;
        break leftScan;
      }
    }
  }

  let maxX = minX;
  rightScan: for (let x = width - 1; x >= minX; x--) {
    for (let y = minY; y <= maxY; y++) {
      if (isContentPixel(data, (y * width + x) * 4, alphaThreshold, whiteThreshold)) {
        maxX = x;
        break rightScan;
      }
    }
  }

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
