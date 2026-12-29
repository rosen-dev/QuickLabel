import { useEffect, useState, type KeyboardEvent } from "react";
import { Lock, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { SIZE_PRESETS, type LabelState } from "../types";
import { clampDimensions, getSizeBounds, resolveLockedSize } from "../utils";
import { FieldInput } from "./FieldInput";

interface SizeSectionProps {
  state: Pick<LabelState, "widthMm" | "heightMm" | "lockRatio">;
  onSizeChange: (widthMm: number, heightMm: number) => void;
  onLockRatioChange: (lockRatio: boolean) => void;
}

export function SizeSection({ state, onSizeChange, onLockRatioChange }: SizeSectionProps) {
  const [widthDraft, setWidthDraft] = useState(String(state.widthMm));
  const [heightDraft, setHeightDraft] = useState(String(state.heightMm));

  useEffect(() => {
    setWidthDraft(String(state.widthMm));
  }, [state.widthMm]);

  useEffect(() => {
    setHeightDraft(String(state.heightMm));
  }, [state.heightMm]);

  const bounds = getSizeBounds(state.lockRatio);
  const activePreset =
    SIZE_PRESETS.find((p) => p.widthMm === state.widthMm && p.heightMm === state.heightMm)?.key || "";

  const commitAxis = (axis: "width" | "height", rawValue: number) => {
    const next = state.lockRatio
      ? resolveLockedSize(axis, rawValue)
      : axis === "width"
        ? clampDimensions(rawValue, state.heightMm)
        : clampDimensions(state.widthMm, rawValue);
    onSizeChange(next.widthMm, next.heightMm);
    setWidthDraft(String(next.widthMm));
    setHeightDraft(String(next.heightMm));
  };

  const handleAxisChange = (axis: "width" | "height", raw: string) => {
    const setDraft = axis === "width" ? setWidthDraft : setHeightDraft;
    const axisBounds = axis === "width" ? bounds.width : bounds.height;
    const currentVal = axis === "width" ? state.widthMm : state.heightMm;

    setDraft(raw);
    if (raw.trim() === "") return;

    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) return;

    const rounded = Math.round(parsed);
    if (rounded > axisBounds.max) {
      commitAxis(axis, rounded);
      return;
    }

    if (rounded < axisBounds.min) {
      if (rounded === axisBounds.min - 1 && currentVal === axisBounds.min) {
        commitAxis(axis, axisBounds.min);
      }
      return;
    }

    commitAxis(axis, rounded);
  };

  const handleAxisBlur = (axis: "width" | "height") => {
    const raw = axis === "width" ? widthDraft : heightDraft;
    const parsed = Number(raw);
    if (raw.trim() === "" || !Number.isFinite(parsed) || parsed <= 0) {
      setWidthDraft(String(state.widthMm));
      setHeightDraft(String(state.heightMm));
      return;
    }
    commitAxis(axis, parsed);
  };

  const handleAxisKeyDown = (axis: "width" | "height", e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleAxisBlur(axis);
    }
  };

  return (
    <section className="space-y-3">
      <Label className="text-xs font-semibold text-slate-700">标签尺寸 (mm)</Label>

      <Tabs
        value={activePreset}
        onValueChange={(key) => {
          const preset = SIZE_PRESETS.find((p) => p.key === key);
          if (preset) onSizeChange(preset.widthMm, preset.heightMm);
        }}
      >
        <TabsList>
          {SIZE_PRESETS.map((preset) => (
            <TabsTrigger key={preset.key} value={preset.key} className="flex-col gap-0 py-1.5">
              <span className="text-xs font-semibold">{preset.label}</span>
              <span className="text-[10px] opacity-75">
                {preset.widthMm}×{preset.heightMm}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex items-end gap-2">
        <FieldInput
          id="inputWidth"
          label="宽 (mm)"
          wrapperClassName="flex-1"
          type="number"
          min={bounds.width.min}
          max={bounds.width.max}
          step={1}
          value={widthDraft}
          onChange={(e) => handleAxisChange("width", e.target.value)}
          onBlur={() => handleAxisBlur("width")}
          onKeyDown={(e) => handleAxisKeyDown("width", e)}
        />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant={state.lockRatio ? "secondary" : "ghost"}
              size="icon"
              className="mb-0.5 shrink-0"
              onClick={() => onLockRatioChange(!state.lockRatio)}
            >
              {state.lockRatio ? (
                <Lock className="size-3.5 text-primary" />
              ) : (
                <Unlock className="size-3.5 text-slate-400" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {state.lockRatio ? "已锁定 3:2 比例（点击解锁自由调整）" : "未锁定比例（点击锁定 3:2）"}
          </TooltipContent>
        </Tooltip>

        <FieldInput
          id="inputHeight"
          label="高 (mm)"
          wrapperClassName="flex-1"
          type="number"
          min={bounds.height.min}
          max={bounds.height.max}
          step={1}
          value={heightDraft}
          onChange={(e) => handleAxisChange("height", e.target.value)}
          onBlur={() => handleAxisBlur("height")}
          onKeyDown={(e) => handleAxisKeyDown("height", e)}
        />
      </div>
    </section>
  );
}
