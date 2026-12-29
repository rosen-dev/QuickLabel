import { useCallback, useState } from "react";
import {
  getCachedTrimmedImage,
  hasCachedTrimmedImage,
  trimImageWithCache
} from "../image-trim";

export function useTrimmedImage(imageSrc: string) {
  const [trimmedBySource, setTrimmedBySource] = useState<Record<string, string>>({});

  const cached = getCachedTrimmedImage(imageSrc);
  const trimmedSrc = cached || trimmedBySource[imageSrc] || imageSrc;

  const handleImageLoad = useCallback(
    (img: HTMLImageElement) => {
      if (img.src.startsWith("data:") || hasCachedTrimmedImage(imageSrc)) return;
      const trimmed = trimImageWithCache(imageSrc, img);
      if (trimmed) {
        setTrimmedBySource((prev) => ({ ...prev, [imageSrc]: trimmed }));
      }
    },
    [imageSrc]
  );

  return { trimmedSrc, handleImageLoad };
}
