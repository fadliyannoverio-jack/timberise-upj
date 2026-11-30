"use client";

import * as React from "react";
import { cn } from "cn";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface StudioSelectOption {
  value: string;
  label: string;
}

interface StudioSelectProps {
  id?: string;
  name?: string;
  options: readonly StudioSelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  "aria-label"?: string;
  className?: string;
  triggerClassName?: string;
}

export function StudioSelect({
  id,
  name,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Pilih opsi",
  "aria-label": ariaLabel,
  className,
  triggerClassName,
}: StudioSelectProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = React.useState<string>(
    defaultValue ?? options[0]?.value ?? ""
  );

  const selectedValue = isControlled ? value : internalValue;
  const selectedLabel =
    options.find((opt) => opt.value === selectedValue)?.label ?? placeholder;

  function handleChange(next: string | null) {
    if (!next) return;
    if (!isControlled) setInternalValue(next);
    onValueChange?.(next);
  }

  return (
    <div className={cn("relative", className)}>
      {name && <input type="hidden" name={name} value={selectedValue} />}
      <Select value={selectedValue} onValueChange={handleChange}>
        <SelectTrigger
          id={id}
          aria-label={ariaLabel}
          className={cn(
            "min-h-11 w-full rounded-[10px] border-input bg-card px-3.5 text-sm font-medium text-foreground shadow-xs hover:bg-secondary/50 data-[size=default]:h-auto",
            triggerClassName
          )}
        >
          <SelectValue>{selectedLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          align="start"
          sideOffset={6}
        >
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
