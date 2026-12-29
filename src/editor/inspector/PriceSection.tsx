import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { LabelState } from "../types";
import { FieldInput } from "./FieldInput";
import { HelpTip } from "./HelpTip";

type PriceFieldKey = "price" | "unit" | "showWholesale" | "wholesalePrice" | "wholesaleUnit";

interface PriceSectionProps {
  state: Pick<LabelState, PriceFieldKey>;
  onFieldChange: <K extends PriceFieldKey>(key: K, value: LabelState[K]) => void;
}

export function PriceSection({ state, onFieldChange }: PriceSectionProps) {
  return (
    <section className="space-y-3">
      <Label className="text-xs font-semibold text-slate-700">价格信息</Label>

      <div className="grid grid-cols-2 gap-2.5">
        <FieldInput
          id="inputPrice"
          label="零售价"
          inputMode="decimal"
          value={state.price}
          placeholder="19.9"
          onChange={(e) => onFieldChange("price", e.target.value)}
        />
        <FieldInput
          id="inputUnit"
          label="零售单位"
          value={state.unit}
          placeholder="/袋"
          onChange={(e) => onFieldChange("unit", e.target.value)}
        />
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-[#c82333]" />
            <Label htmlFor="toggleWholesale" className="cursor-pointer text-xs font-semibold text-slate-800">
              主推批发价框
            </Label>
            <HelpTip content="开启后展示红底超大批发价，让买家一眼先看到批发价；关闭后零售价恢复最大字号。" />
          </div>
          <Switch
            id="toggleWholesale"
            checked={state.showWholesale}
            onCheckedChange={(checked) => onFieldChange("showWholesale", checked)}
          />
        </div>

        {state.showWholesale && (
          <div className="grid grid-cols-2 gap-2.5">
            <FieldInput
              id="inputWholesalePrice"
              label="批发价"
              inputMode="decimal"
              value={state.wholesalePrice}
              placeholder="16.9"
              onChange={(e) => onFieldChange("wholesalePrice", e.target.value)}
            />
            <FieldInput
              id="inputWholesaleUnit"
              label="批发单位"
              value={state.wholesaleUnit}
              placeholder="/袋"
              onChange={(e) => onFieldChange("wholesaleUnit", e.target.value)}
            />
          </div>
        )}
      </div>
    </section>
  );
}
