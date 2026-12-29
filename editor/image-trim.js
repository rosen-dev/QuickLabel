const trimmedUrlCache = new Map();

function isContentPixel(data, offset, alphaThreshold, whiteThreshold) {
  const a = data[offset + 3];
  if (a <= alphaThreshold) return false;
  return (
    data[offset] < whiteThreshold ||
    data[offset + 1] < whiteThreshold ||
    data[offset + 2] < whiteThreshold
  );
}

export function findTrimBounds(data, width, height, { alphaThreshold = 10, whiteThreshold = 248 } = {}) {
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

export function trimImageToCanvas(img, options) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return null;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0);

  let data;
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
  return out;
}

export function trimImageMargins(img, options) {
  const out = trimImageToCanvas(img, options);
  return out ? out.toDataURL("image/png") : null;
}

function loadOffscreenImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function canvasToObjectUrl(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob ? URL.createObjectURL(blob) : null);
    }, "image/png");
  });
}

export function loadTrimmedImageUrl(src, options) {
  if (!src) return Promise.resolve(src);
  if (trimmedUrlCache.has(src)) {
    return trimmedUrlCache.get(src);
  }

  const task = loadOffscreenImage(src)
    .then(async (img) => {
      const trimmedCanvas = trimImageToCanvas(img, options);
      if (!trimmedCanvas) return src;
      const blobUrl = await canvasToObjectUrl(trimmedCanvas);
      return blobUrl || trimmedCanvas.toDataURL("image/png");
    })
    .catch((err) => {
      trimmedUrlCache.delete(src);
      throw err;
    });

  trimmedUrlCache.set(src, task);
  return task;
}

export function waitForImageElement(img) {
  if (img.complete) {
    if (img.naturalWidth > 0 && typeof img.decode === "function") {
      return img.decode().catch(() => {});
    }
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const done = () => {
      img.removeEventListener("load", done);
      img.removeEventListener("error", done);
      resolve();
    };
    img.addEventListener("load", done);
    img.addEventListener("error", done);
  });
}
