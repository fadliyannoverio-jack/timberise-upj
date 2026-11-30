"use client";

import * as React from "react";
import { cn } from "cn";

function formatThousandsId(digitsOnly: string): string {
  if (!digitsOnly) return "";
  const cleaned = digitsOnly.replace(/^0+(?=\d)/, "");
  return cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

interface CurrencyInputProps {
  id: string;
  name: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (rawDigits: string) => void;
  placeholder?: string;
  exampleText?: string;
  required?: boolean;
  className?: string;
}

export function CurrencyInput({
  id,
  name,
  value,
  defaultValue,
  onValueChange,
  placeholder = "00.000",
  exampleText = "Contoh nominal: 30.000",
  required,
  className,
}: CurrencyInputProps) {
  const isControlled = value !== undefined;
  const [internalDigits, setInternalDigits] = React.useState(
    (defaultValue ?? "").replace(/\D/g, "")
  );

  const rawDigits = (isControlled ? value : internalDigits).replace(/\D/g, "");
  const displayValue = formatThousandsId(rawDigits);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const digits = e.target.value.replace(/\D/g, "");
    if (!isControlled) setInternalDigits(digits);
    onValueChange?.(digits);
  }

  return (
    <div className="space-y-1">
      <input type="hidden" name={name} value={rawDigits} required={required} />
      <div
        className={cn(
          "flex min-h-11 items-center overflow-hidden rounded-xl border border-input bg-card transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
          className
        )}
      >
        <span className="inline-flex min-h-11 items-center border-r border-border bg-secondary/60 px-3 font-mono text-xs font-semibold text-muted-foreground select-none">
          Rp
        </span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={displayValue}
          onChange={handleChange}
          placeholder={placeholder}
          required={required}
          className="min-h-11 w-full bg-transparent px-3 font-mono text-sm font-semibold text-foreground placeholder:text-muted-foreground/75 focus:outline-none"
        />
      </div>
      {exampleText && (
        <p className="font-mono text-[11px] text-muted-foreground">
          {exampleText}
        </p>
      )}
    </div>
  );
}
