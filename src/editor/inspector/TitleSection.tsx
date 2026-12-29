import { Label } from "@/components/ui/label";
import type { LabelState } from "../types";
import { FieldInput } from "./FieldInput";

interface TitleSectionProps {
  state: Pick<LabelState, "title1" | "title2" | "title3">;
  onFieldChange: <K extends "title1" | "title2" | "title3">(key: K, value: string) => void;
}

export function TitleSection({ state, onFieldChange }: TitleSectionProps) {
  return (
    <section className="space-y-3">
      <Label className="text-xs font-semibold text-slate-700">商品标题</Label>
      <div className="space-y-2">
        <FieldInput
          id="inputTitle1"
          label="标题 1"
          value={state.title1}
          placeholder="输入品牌或主品名"
          onChange={(e) => onFieldChange("title1", e.target.value)}
        />
        <FieldInput
          id="inputTitle2"
          label="标题 2"
          value={state.title2}
          placeholder="输入口味或品名第二行"
          onChange={(e) => onFieldChange("title2", e.target.value)}
        />
        <FieldInput
          id="inputTitle3"
          label="标题 3（规格备注，可留空）"
          value={state.title3}
          placeholder="例如：1.32千克 66只装"
          onChange={(e) => onFieldChange("title3", e.target.value)}
        />
      </div>
    </section>
  );
}
