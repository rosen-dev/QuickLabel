import { useRef, useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useLabelExport } from "./hooks/useLabelExport";
import { useStageScale } from "./hooks/useStageScale";
import { useTrimmedImage } from "./hooks/useTrimmedImage";
import { InspectorPanel } from "./InspectorPanel";
import { LabelCanvas } from "./LabelCanvas";
import { StageToolbar } from "./StageToolbar";
import { createInitialState, TEMPLATE_CONFIGS } from "./templates/registry";
import type { LabelState, SizePresetKey, TemplateType } from "./types";

export function EditorApp() {
  const [state, setState] = useState<LabelState>(createInitialState);
  const stageRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  const scale = useStageScale(stageRef, state);
  const { trimmedSrc, handleImageLoad } = useTrimmedImage(state.imageSrc);
  const { exportingFormat, handleExport } = useLabelExport(labelRef, state);

  const handleTemplateChange = (template: TemplateType) => {
    if (template === state.template) return;
    setState((prev) => ({
      ...prev,
      template,
      isPrintView: false,
      ...TEMPLATE_CONFIGS[template].defaults
    }));
  };

  const handleFieldChange = <K extends keyof LabelState>(key: K, value: LabelState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const handlePresetChange = (presetKey: SizePresetKey) => {
    setState((prev) => ({ ...prev, presetKey }));
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="grid h-screen grid-cols-1 overflow-hidden lg:grid-cols-[1fr_340px]">
        <main
          ref={stageRef}
          className="ql-stage-dots relative flex flex-col items-center justify-center overflow-auto p-8 pt-20"
        >
          <div className="absolute top-4 left-1/2 z-10 -translate-x-1/2">
            <StageToolbar
              state={state}
              onPrintViewChange={(isPrintView) => handleFieldChange("isPrintView", isPrintView)}
            />
          </div>

          <LabelCanvas
            ref={labelRef}
            state={state}
            scale={scale}
            trimmedSrc={trimmedSrc}
            onImageLoad={handleImageLoad}
          />
        </main>

        <InspectorPanel
          state={state}
          exportingFormat={exportingFormat}
          onTemplateChange={handleTemplateChange}
          onFieldChange={handleFieldChange}
          onPresetChange={handlePresetChange}
          onExport={handleExport}
        />
      </div>
    </TooltipProvider>
  );
}
