import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { LabelState } from "../types";
import { splitPrice } from "../utils";

interface PromoLabelLayoutProps {
  state: LabelState;
  trimmedSrc: string;
  onImageLoad: (img: HTMLImageElement) => void;
}

function estimatePromoScale(intPart: string, decPart: string, unitText: string): number {
  let units = intPart.length * 0.56;
  if (decPart) {
    units += 0.16 + decPart.length * 0.28;
  }
  for (const ch of unitText) {
    units += ch.charCodeAt(0) > 127 && ch !== "¥" && ch !== "￥" ? 0.34 : 0.25;
  }
  return Math.min(1, 1.24 / Math.max(0.56, units));
}

export function PromoLabelLayout({ state, trimmedSrc, onImageLoad }: PromoLabelLayoutProps) {
  const showWholesale = state.showWholesale;
  const mainRawPrice = showWholesale ? state.wholesalePrice : state.price;
  const mainUnit = (showWholesale ? state.wholesaleUnit : state.unit).trim();
  const mainPrice = splitPrice(mainRawPrice);

  const retailPrice = splitPrice(state.price);
  const retailUnit = state.unit.trim();
  const retailDigits = retailPrice.decPart
    ? `${retailPrice.intPart}.${retailPrice.decPart}`
    : retailPrice.intPart;

  const mainTitle = [state.title1.trim(), state.title2.trim()].filter(Boolean).join(" ");
  const subTitle = state.title3.trim();
  const promoScale = estimatePromoScale(mainPrice.intPart, mainPrice.decPart, mainUnit);

  return (
    <>
      <div className="ql-promo-title-bar">
        <div className={cn("ql-promo-title-inner", subTitle && "has-sub")}>
          {mainTitle && <span className="ql-promo-title-main">{mainTitle}</span>}
          {subTitle && <span className="ql-promo-title-sub">{subTitle}</span>}
        </div>
      </div>

      <div className="ql-promo-body">
        <div className="ql-promo-side">
          <span className="ql-promo-main-label">{showWholesale ? "批发价" : "零售价"}</span>
          {showWholesale && (
            <div className="ql-promo-retail-box">
              <span className="ql-promo-retail-label">零售价</span>
              <span className="ql-promo-retail-value">
                <span>{retailDigits}</span>
                {retailUnit && <span className="ql-promo-retail-unit">{retailUnit}</span>}
              </span>
            </div>
          )}
        </div>

        <div
          className="ql-promo-price"
          style={{ "--promo-scale": promoScale.toFixed(3) } as CSSProperties}
        >
          <span className="ql-promo-price-int">{mainPrice.intPart}</span>
          {mainPrice.decPart && <span className="ql-promo-price-dot" />}
          {(mainPrice.decPart || mainUnit) && (
            <span className="ql-promo-price-tail">
              {mainPrice.decPart && <span className="ql-promo-price-dec">{mainPrice.decPart}</span>}
              {mainUnit && <span className="ql-promo-price-unit">{mainUnit}</span>}
            </span>
          )}
        </div>
      </div>

      <div className="ql-promo-image-wrap">
        <img
          className="ql-promo-image"
          src={trimmedSrc}
          alt="商品图片预览"
          onLoad={(e) => onImageLoad(e.currentTarget)}
        />
      </div>
    </>
  );
}
