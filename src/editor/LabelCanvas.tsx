import * as React from "react";
import { cn } from "@/lib/utils";
import { PromoLabelLayout } from "./PromoLabelLayout";
import type { LabelState } from "./types";
import { getLabelUnitRatio, splitPrice } from "./utils";
import "./styles/label-base.css";
import "./styles/label-vertical.css";
import "./styles/label-promo.css";

export interface LabelCanvasProps {
  state: LabelState;
  scale: number;
  trimmedSrc: string;
  onImageLoad: (img: HTMLImageElement) => void;
}

function PriceDisplay({ price, unit }: { price: string; unit: string }) {
  const { intPart, decPart } = splitPrice(price);
  const unitText = unit.trim();

  return (
    <>
      <span className="ql-price-int">{intPart}</span>
      {decPart && <span className="ql-price-dot" />}
      {(decPart || unitText) && (
        <div className="ql-price-tail">
          {decPart && <span className="ql-price-dec">{decPart}</span>}
          {unitText && <span className="ql-price-unit">{unitText}</span>}
        </div>
      )}
    </>
  );
}

export const LabelCanvas = React.forwardRef<HTMLDivElement, LabelCanvasProps>(
  ({ state, scale, trimmedSrc, onImageLoad }, ref) => {
    const ratio = getLabelUnitRatio(state);
    const rotateCss = state.template === "vertical" && state.isPrintView;

    const styleVars = {
      "--label-w-mm": String(state.widthMm),
      "--label-h-mm": String(state.heightMm),
      "--scale": scale.toFixed(3),
      "--ratio": ratio.toFixed(4)
    } as React.CSSProperties;

    const t1 = state.title1.trim();
    const t2 = state.title2.trim();
    const t3 = state.title3.trim();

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
            <>
              <div className="ql-label-top-area">
                <div className="ql-label-header">
                  <div className="ql-label-titles">
                    {t1 && <div className="ql-label-title-1">{t1}</div>}
                    {t2 && <div className="ql-label-title-2">{t2}</div>}
                    {t3 && <div className="ql-label-title-3">{t3}</div>}
                  </div>
                  <div className="ql-price-badge">
                    <PriceDisplay price={state.price} unit={state.unit} />
                  </div>
                </div>

                {state.showWholesale && (
                  <div className="ql-wholesale-badge">
                    <span className="ql-wholesale-label">批发价</span>
                    <div className="ql-wholesale-main">
                      <PriceDisplay price={state.wholesalePrice} unit={state.wholesaleUnit} />
                    </div>
                  </div>
                )}
              </div>

              <div className="ql-label-image-wrap">
                <img
                  className="ql-label-image"
                  src={trimmedSrc}
                  alt="商品图片预览"
                  onLoad={(e) => onImageLoad(e.currentTarget)}
                />
              </div>
            </>
          )}
        </div>
      </div>
    );
  }
);
LabelCanvas.displayName = "LabelCanvas";
