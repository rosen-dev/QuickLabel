import { useCallback, useState, type RefObject } from "react";
import { exportLabels, triggerDownload, type ExportFormat } from "@/export";
import { captureLabelToCanvas } from "../capture-label";
import { TEMPLATE_CONFIGS } from "../templates/registry";
import type { LabelState } from "../types";
import { getDisplaySize } from "../utils";

export function useLabelExport(labelRef: RefObject<HTMLDivElement | null>, state: LabelState) {
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(null);

  const handleExport = useCallback(
    async (format: ExportFormat) => {
      const element = labelRef.current;
      if (!element || exportingFormat) return;

      setExportingFormat(format);
      try {
        const rotateMinus90 = TEMPLATE_CONFIGS[state.template].supportsPrintRotation && state.isPrintView;
        const { widthMm: outWidthMm, heightMm: outHeightMm } = getDisplaySize(state);
        const baseTitle = state.title1.trim() || state.title2.trim() || state.title3.trim() || "label";
        const id = `${baseTitle}-${outWidthMm}x${outHeightMm}mm`;

        const result = await exportLabels(
          [
            {
              id,
              widthMm: outWidthMm,
              heightMm: outHeightMm,
              render: (dpi) =>
                captureLabelToCanvas(element, {
                  template: state.template,
                  presetKey: state.presetKey,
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
    },
    [labelRef, state, exportingFormat]
  );

  return { exportingFormat, handleExport };
}
