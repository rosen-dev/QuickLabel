import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FieldInputProps extends ComponentProps<typeof Input> {
  id: string;
  label: string;
  wrapperClassName?: string;
}

export function FieldInput({ id, label, wrapperClassName, ...inputProps }: FieldInputProps) {
  return (
    <div className={cn("space-y-1", wrapperClassName)}>
      <Label htmlFor={id} className="text-[11px] text-slate-500">
        {label}
      </Label>
      <Input id={id} {...inputProps} />
    </div>
  );
}
