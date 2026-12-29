import * as React from "react";
import { cn } from "@/lib/utils";
import { PromoLabelLayout } from "./templates/PromoLabelLayout";
import { TEMPLATE_CONFIGS } from "./templates/registry";
import { StandardLabelLayout } from "./templates/StandardLabelLayout";
import type { LabelState } from "./types";
import { getLabelUnitRatio, getPresetSize } from "./utils";
import "./styles/label-shell.css";
import "./styles/label-standard.css";
import "./styles/label-vertical.css";
import "./styles/label-promo.css";

export interface LabelCanvasProps {
  state: LabelState;
  scale: number;
  trimmedSrc: string;
  onImageLoad: (img: HTMLImageElement) => void;
}

export const LabelCanvas = React.forwardRef<HTMLDivElement, LabelCanvasProps>(
  ({ state, scale, trimmedSrc, onImageLoad }, ref) => {
    const { widthMm, heightMm } = getPresetSize(state.template, state.presetKey);
    const ratio = getLabelUnitRatio(state);
    const rotateCss = TEMPLATE_CONFIGS[state.template].supportsPrintRotation && state.isPrintView;

    const styleVars = {
      "--label-w-mm": String(widthMm),
      "--label-h-mm": String(heightMm),
      "--scale": scale.toFixed(3),
      "--ratio": ratio.toFixed(4)
    } as React.CSSProperties;

    return (
      <div className={cn("ql-label-shadow", rotateCss && "rotated")}>
        <div
          ref={ref}
          style={styleVars}
          className={cn(
            "ql-label",
            state.template === "vertical" && "vertical",
            state.template === "promo" && "promo",
            state.showWholesale && "has-wholesale"
          )}
        >
          {state.template === "promo" ? (
            <PromoLabelLayout state={state} trimmedSrc={trimmedSrc} onImageLoad={onImageLoad} />
          ) : (
            <StandardLabelLayout state={state} trimmedSrc={trimmedSrc} onImageLoad={onImageLoad} />
          )}
        </div>
      </div>
    );
  }
);
LabelCanvas.displayName = "LabelCanvas";
