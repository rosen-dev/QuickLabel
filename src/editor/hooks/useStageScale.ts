import { useEffect, useState, type RefObject } from "react";
import type { LabelState } from "../types";
import { getDisplaySize } from "../utils";

type ScaleState = Pick<LabelState, "template" | "presetKey" | "isPrintView">;

export function useStageScale(stageRef: RefObject<HTMLElement | null>, state: ScaleState): number {
  const [scale, setScale] = useState<number>(5.5);
  const { template, presetKey, isPrintView } = state;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const recompute = () => {
      const { widthMm: visualW, heightMm: visualH } = getDisplaySize({
        template,
        presetKey,
        isPrintView
      });
      const availW = Math.max(240, stage.clientWidth - 88);
      const availH = Math.max(200, stage.clientHeight - 136);
      const baseScale = Math.min(6.2, availW / 120, availH / 120);
      setScale(Math.min(baseScale, availW / visualW, availH / visualH));
    };

    recompute();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(recompute);
      observer.observe(stage);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", recompute);
    return () => window.removeEventListener("resize", recompute);
  }, [stageRef, template, presetKey, isPrintView]);

  return scale;
}
