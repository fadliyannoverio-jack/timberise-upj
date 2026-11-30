"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const WEEKDAYS_ID = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function parseIsoDate(iso?: string): Date {
  if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date();
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDateId(iso: string): string {
  const d = parseIsoDate(iso);
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

interface StudioDatePickerProps {
  id?: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
  className?: string;
}

export function StudioDatePicker({
  id,
  name,
  defaultValue,
  required,
  className,
}: StudioDatePickerProps) {
  const initialIso = defaultValue || toIsoDate(new Date());
  const [selectedIso, setSelectedIso] = React.useState(initialIso);
  const [open, setOpen] = React.useState(false);

  const selectedDate = parseIsoDate(selectedIso);
  const [viewYear, setViewYear] = React.useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(selectedDate.getMonth());

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  function shiftMonth(delta: number) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  function handleSelectDay(day: number) {
    const nextIso = toIsoDate(new Date(viewYear, viewMonth, day));
    setSelectedIso(nextIso);
    setOpen(false);
  }

  function handleSelectToday() {
    const now = new Date();
    setSelectedIso(toIsoDate(now));
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setOpen(false);
  }

  return (
    <div className={cn("relative", className)}>
      <input type="hidden" name={name} value={selectedIso} required={required} />

      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Trigger
          id={id}
          type="button"
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-input bg-card px-3.5 text-sm font-medium text-foreground transition-colors outline-none hover:bg-secondary/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="inline-flex items-center gap-2 font-mono text-sm">
            <CalendarDays
              className="size-4 text-[var(--terracotta)]"
              aria-hidden="true"
            />
            <span>{formatDateId(selectedIso)}</span>
          </span>
          <span className="text-xs text-muted-foreground">{selectedIso}</span>
        </PopoverPrimitive.Trigger>

        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Positioner
            side="bottom"
            align="start"
            sideOffset={6}
            className="z-[60]"
          >
            <PopoverPrimitive.Popup className="w-[300px] rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-xl outline-none">
              <div className="mb-3 flex items-center justify-between">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Bulan sebelumnya"
                  onClick={() => shiftMonth(-1)}
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </Button>
                <span className="font-display text-sm font-bold text-foreground">
                  {MONTH_NAMES_ID[viewMonth]} {viewYear}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Bulan berikutnya"
                  onClick={() => shiftMonth(1)}
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              </div>

              <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-semibold text-muted-foreground">
                {WEEKDAYS_ID.map((w) => (
                  <span key={w} className="py-1">
                    {w}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: startOffset }).map((_, i) => (
                  <span key={`empty-${i}`} aria-hidden="true" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const day = idx + 1;
                  const cellIso = toIsoDate(new Date(viewYear, viewMonth, day));
                  const isSelected = cellIso === selectedIso;
                  const isToday = cellIso === toIsoDate(new Date());
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleSelectDay(day)}
                      className={cn(
                        "flex h-9 w-full items-center justify-center rounded-lg font-mono text-xs font-semibold transition-colors",
                        isSelected
                          ? "bg-[var(--terracotta)] text-[var(--terracotta-foreground)]"
                          : isToday
                            ? "border border-eco/40 bg-eco-soft text-eco"
                            : "text-foreground hover:bg-secondary"
                      )}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
                <button
                  type="button"
                  onClick={handleSelectToday}
                  className="min-h-8 rounded-lg px-2 text-xs font-semibold text-[var(--terracotta)] hover:bg-secondary"
                >
                  Pilih Hari Ini
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="min-h-8 rounded-lg px-2 text-xs font-medium text-muted-foreground hover:bg-secondary"
                >
                  Tutup
                </button>
              </div>
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </div>
  );
}
