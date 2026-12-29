import {
  BadgePercent,
  FileDown,
  ImageDown,
  Loader2,
  RectangleHorizontal,
  RectangleVertical,
  type LucideIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ExportFormat } from "@/export";
import { HelpTip } from "./inspector/HelpTip";
import { PriceSection } from "./inspector/PriceSection";
import { SizeSection } from "./inspector/SizeSection";
import { TitleSection } from "./inspector/TitleSection";
import { TEMPLATE_LIST } from "./templates/registry";
import type { LabelState, SizePresetKey, TemplateType } from "./types";

const TEMPLATE_ICONS: Record<TemplateType, LucideIcon> = {
  horizontal: RectangleHorizontal,
  vertical: RectangleVertical,
  promo: BadgePercent
};

interface InspectorPanelProps {
  state: LabelState;
  exportingFormat: ExportFormat | null;
  onTemplateChange: (template: TemplateType) => void;
  onFieldChange: <K extends keyof LabelState>(key: K, value: LabelState[K]) => void;
  onPresetChange: (presetKey: SizePresetKey) => void;
  onExport: (format: ExportFormat) => void;
}

export function InspectorPanel({
  state,
  exportingFormat,
  onTemplateChange,
  onFieldChange,
  onPresetChange,
  onExport
}: InspectorPanelProps) {
  return (
    <aside className="flex h-full flex-col border-l border-slate-200 bg-white">
      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold text-slate-700">包装版式</Label>
            <HelpTip content="横版适合袋装/扁盒，竖版适合立式盒装，红底促销采用 2:1 扁长比例适合主推爆款低价。" />
          </div>
          <Tabs
            value={state.template}
            onValueChange={(value) => onTemplateChange(value as TemplateType)}
          >
            <TabsList>
              {TEMPLATE_LIST.map((tpl) => {
                const Icon = TEMPLATE_ICONS[tpl.key];
                return (
                  <TabsTrigger key={tpl.key} value={tpl.key} className="gap-1 px-1.5">
                    <Icon className="size-3.5" />
                    {tpl.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        </section>

        <Separator />
        <TitleSection state={state} onFieldChange={onFieldChange} />
        <Separator />
        <PriceSection state={state} onFieldChange={onFieldChange} />
        <Separator />
        <SizeSection state={state} onPresetChange={onPresetChange} />
      </div>

      <div className="border-t border-slate-200 bg-slate-50/60 p-4">
        <div className="grid grid-cols-2 gap-2.5">
          <Button
            type="button"
            disabled={exportingFormat !== null}
            onClick={() => onExport("pdf")}
          >
            {exportingFormat === "pdf" ? <Loader2 className="animate-spin" /> : <FileDown />}
            导出 PDF
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={exportingFormat !== null}
            onClick={() => onExport("png")}
          >
            {exportingFormat === "png" ? <Loader2 className="animate-spin" /> : <ImageDown />}
            导出 PNG
          </Button>
        </div>
      </div>
    </aside>
  );
}
