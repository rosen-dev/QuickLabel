import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SIZE_PRESET_OPTIONS } from "../templates/registry";
import type { LabelState, SizePresetKey } from "../types";
import { getPresetSize } from "../utils";

interface SizeSectionProps {
  state: Pick<LabelState, "template" | "presetKey">;
  onPresetChange: (presetKey: SizePresetKey) => void;
}

export function SizeSection({ state, onPresetChange }: SizeSectionProps) {
  return (
    <section className="space-y-3">
      <Label className="text-xs font-semibold text-slate-700">标签尺寸 (mm)</Label>

      <Tabs value={state.presetKey} onValueChange={(key) => onPresetChange(key as SizePresetKey)}>
        <TabsList>
          {SIZE_PRESET_OPTIONS.map((preset) => {
            const size = getPresetSize(state.template, preset.key);
            return (
              <TabsTrigger key={preset.key} value={preset.key} className="flex-col gap-0 py-1.5">
                <span className="text-xs font-semibold">{preset.label}</span>
                <span className="text-[10px] opacity-75">
                  {size.widthMm}×{size.heightMm}
                </span>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>
    </section>
  );
}
