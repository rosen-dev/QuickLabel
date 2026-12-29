import { RotateCcw, Smartphone, Ruler } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TEMPLATE_CONFIGS } from "./templates/registry";
import type { LabelState } from "./types";
import { getDisplaySize } from "./utils";

interface StageToolbarProps {
  state: LabelState;
  onPrintViewChange: (isPrintView: boolean) => void;
}

export function StageToolbar({ state, onPrintViewChange }: StageToolbarProps) {
  const { widthMm: displayW, heightMm: displayH } = getDisplaySize(state);
  const config = TEMPLATE_CONFIGS[state.template];
  const orientationText =
    config.supportsPrintRotation && state.isPrintView
      ? "竖版 · 横放印刷视角"
      : config.orientationLabel;

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border border-slate-200/80 bg-white/90 px-3 py-1.5 shadow-sm backdrop-blur">
      <div className="flex items-center gap-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
          <Ruler className="size-3.5 text-slate-500" />
          {displayW} × {displayH} mm
        </span>
        <span className="text-slate-500">{orientationText}</span>
      </div>

      {config.supportsPrintRotation && (
        <>
          <div className="h-4 w-px bg-slate-200" />
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="w-48">
                <Tabs
                  value={state.isPrintView ? "print" : "upright"}
                  onValueChange={(v) => onPrintViewChange(v === "print")}
                >
                  <TabsList className="h-8">
                    <TabsTrigger value="upright" className="h-6 px-2 text-xs">
                      <Smartphone className="size-3.5" />
                      竖向编辑
                    </TabsTrigger>
                    <TabsTrigger value="print" className="h-6 px-2 text-xs">
                      <RotateCcw className="size-3.5" />
                      横放打印
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              竖版标签默认竖向编辑，切换“横放打印”可将整张标签逆时针转 90°，与横版标签同尺寸混印，贴冰柜时再立起来贴。
            </TooltipContent>
          </Tooltip>
        </>
      )}
    </div>
  );
}
