import { useCallback, useRef, useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { exportLabels, triggerDownload, type ExportFormat } from "@/export";
import { captureLabelToCanvas } from "./capture-label";
import { getCachedTrimmedImage, trimImageWithCache } from "./image-trim";
import { InspectorPanel } from "./InspectorPanel";
import { LabelCanvas } from "./LabelCanvas";
import { StageToolbar } from "./StageToolbar";
import {
  createInitialState,
  TEMPLATE_DEFAULTS,
  type LabelState,
  type TemplateType
} from "./types";
import { useStageScale } from "./useStageScale";
import { clampDimensions, getDisplaySize, resolveLockedSize } from "./utils";

export function EditorApp() {
  const [state, setState] = useState<LabelState>(createInitialState);
  const [trimmedSrc, setTrimmedSrc] = useState<string>(TEMPLATE_DEFAULTS.horizontal.imageSrc);
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null);

  const stageRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const trimmedSourceKeyRef = useRef<string>("");

  const scale = useStageScale(stageRef, state);

  const handleTemplateChange = (template: TemplateType) => {
    if (template === state.template) return;
    const defaults = TEMPLATE_DEFAULTS[template];
    const cached = getCachedTrimmedImage(defaults.imageSrc);

    if (cached !== undefined) {
      trimmedSourceKeyRef.current = defaults.imageSrc;
      setTrimmedSrc(cached || defaults.imageSrc);
    } else {
      trimmedSourceKeyRef.current = "";
      setTrimmedSrc(defaults.imageSrc);
    }

    setState((prev) => ({
      ...prev,
      template,
      isPrintView: false,
      ...defaults
    }));
  };

  const handleFieldChange = <K extends keyof LabelState>(key: K, value: LabelState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const handleSizeChange = (widthMm: number, heightMm: number) => {
    const safe = clampDimensions(widthMm, heightMm);
    setState((prev) => ({ ...prev, ...safe }));
  };

  const handleLockRatioChange = (lockRatio: boolean) => {
    setState((prev) => {
      if (!lockRatio) return { ...prev, lockRatio: false };
      return {
        ...prev,
        lockRatio: true,
        ...resolveLockedSize("width", prev.widthMm)
      };
    });
  };

  const handleImageLoad = useCallback(
    (img: HTMLImageElement) => {
      if (trimmedSourceKeyRef.current === state.imageSrc) return;
      trimmedSourceKeyRef.current = state.imageSrc;
      const trimmed = trimImageWithCache(state.imageSrc, img);
      if (trimmed) {
        setTrimmedSrc(trimmed);
      }
    },
    [state.imageSrc]
  );

  const handleExport = async (format: ExportFormat) => {
    if (!labelRef.current || exportingFormat) return;
    setExportingFormat(format);
    try {
      const rotateMinus90 = state.template === "vertical" && state.isPrintView;
      const { widthMm: outWidthMm, heightMm: outHeightMm } = getDisplaySize(state);
      const baseTitle = state.title1.trim() || state.title2.trim() || state.title3.trim() || "label";
      const id = `${baseTitle}-${outWidthMm}x${outHeightMm}mm`;
      const element = labelRef.current;

      const result = await exportLabels(
        [
          {
            id,
            widthMm: outWidthMm,
            heightMm: outHeightMm,
            render: (dpi) =>
              captureLabelToCanvas(element, {
                template: state.template,
                widthMm: state.widthMm,
                heightMm: state.heightMm,
                rotateMinus90,
                dpi
              })
          }
        ],
        { format, dpi: 300, filename: id }
      );
      triggerDownload(result.blob, result.filename);
    } catch (err) {
      console.error("Label export failed:", err);
      window.alert("导出失败，请重试。");
    } finally {
      setExportingFormat(null);
    }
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
          onSizeChange={handleSizeChange}
          onLockRatioChange={handleLockRatioChange}
          onExport={handleExport}
        />
      </div>
    </TooltipProvider>
  );
}
