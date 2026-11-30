"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { WOOD_WASTE_IMPACTS } from "@/lib/constants";

const CRAFT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ImpactExplorer() {
  const [selectedCode, setSelectedCode] = React.useState<string>(
    WOOD_WASTE_IMPACTS[0].code
  );

  const activeImpact =
    WOOD_WASTE_IMPACTS.find((item) => item.code === selectedCode) ??
    WOOD_WASTE_IMPACTS[0];

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
      {/* Interactive detail showcase */}
      <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8 lg:col-span-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeImpact.code}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: CRAFT_EASE }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="font-mono text-xs font-bold tracking-wider text-cedar uppercase">
                Dampak {activeImpact.code} / 06
              </span>
              <span className="rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
                {activeImpact.tag}
              </span>
            </div>

            <h3 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {activeImpact.title}
            </h3>

            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {activeImpact.summary}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 rounded-lg border border-eco/25 bg-eco-soft p-4">
          <p className="text-xs font-bold tracking-wide text-eco uppercase">
            Respon TIMBERISE
          </p>
          <p className="mt-1 text-sm font-medium text-foreground">
            {activeImpact.actionNote}
          </p>
        </div>
      </div>

      {/* 6-item interactive selector list */}
      <div
        role="tablist"
        aria-label="Pilih 6 dampak penumpukan sampah kayu"
        className="divide-y divide-border rounded-xl border border-border bg-card px-3 py-2 shadow-xs sm:px-4 lg:col-span-6"
      >
        {WOOD_WASTE_IMPACTS.map((impact) => {
          const isActive = impact.code === selectedCode;
          return (
            <button
              key={impact.code}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCode(impact.code)}
              className="relative flex min-h-14 w-full items-center justify-between gap-4 rounded-lg px-3 py-3 text-left transition-colors hover:bg-secondary/50"
            >
              {isActive && (
                <motion.span
                  layoutId="impact-active-bar"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-y-2 left-0 w-1 rounded-full bg-cedar"
                />
              )}
              <div className="flex items-baseline gap-3.5 pl-2">
                <span
                  className={`font-mono text-xs font-bold ${
                    isActive ? "text-cedar" : "text-muted-foreground"
                  }`}
                >
                  {impact.code}
                </span>
                <span
                  className={`text-sm font-bold sm:text-base ${
                    isActive ? "text-foreground" : "text-foreground/80"
                  }`}
                >
                  {impact.title}
                </span>
              </div>
              <span className="shrink-0 text-xs font-medium text-muted-foreground">
                {impact.tag}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
