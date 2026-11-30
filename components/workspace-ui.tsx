"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  Copy,
  LayoutGrid,
  List,
  Search,
  Sparkles,
  Ticket,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const WORKSPACE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const WORKSPACE_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
};

export interface WorkspaceTabItem<T extends string> {
  key: T;
  label: string;
  count?: number;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

export function WorkspaceSidebarNav<T extends string>({
  items,
  activeKey,
  onSelect,
  layoutIdPrefix,
}: {
  items: WorkspaceTabItem<T>[];
  activeKey: T;
  onSelect: (key: T) => void;
  layoutIdPrefix: string;
}) {
  return (
    <div className="space-y-1" role="tablist" aria-orientation="vertical">
      {items.map((item) => {
        const active = item.key === activeKey;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(item.key)}
            className={cn(
              "relative flex min-h-11 w-full items-center justify-between gap-2.5 rounded-xl px-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "font-bold text-foreground"
                : "font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
            )}
          >
            {active && (
              <motion.span
                layoutId={`${layoutIdPrefix}-sidebar-bg`}
                transition={WORKSPACE_SPRING}
                className="pointer-events-none absolute inset-0 rounded-xl border border-border bg-card shadow-xs"
              />
            )}
            {active && (
              <motion.span
                layoutId={`${layoutIdPrefix}-sidebar-accent`}
                transition={WORKSPACE_SPRING}
                className="pointer-events-none absolute inset-y-2.5 left-0 w-1 rounded-r-full bg-[var(--terracotta)]"
              />
            )}
            <span className="relative z-10 flex min-w-0 items-center gap-2.5 pl-1">
              <item.icon
                className={cn(
                  "size-4 shrink-0",
                  active ? "text-[var(--terracotta)]" : "text-muted-foreground",
                )}
                aria-hidden={true}
              />
              <span className="truncate">{item.label}</span>
            </span>
            {typeof item.count === "number" ? (
              <span
                className={cn(
                  "relative z-10 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold",
                  active
                    ? "bg-primary/12 text-primary"
                    : "bg-secondary text-muted-foreground",
                )}
              >
                {item.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function WorkspaceTabRail<T extends string>({
  items,
  activeKey,
  onSelect,
  layoutIdPrefix,
}: {
  items: WorkspaceTabItem<T>[];
  activeKey: T;
  onSelect: (key: T) => void;
  layoutIdPrefix: string;
}) {
  return (
    <div
      role="tablist"
      className="flex w-full flex-wrap items-center gap-1.5 rounded-2xl border border-border bg-secondary/45 p-1.5"
    >
      {items.map((item) => {
        const active = item.key === activeKey;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(item.key)}
            className={cn(
              "relative inline-flex min-h-10 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active && (
              <motion.span
                layoutId={`${layoutIdPrefix}-pill`}
                transition={WORKSPACE_SPRING}
                className="pointer-events-none absolute inset-0 rounded-xl border border-border bg-card shadow-xs"
              />
            )}
            <item.icon
              className={cn(
                "relative z-10 size-4 shrink-0",
                active ? "text-[var(--terracotta)]" : "text-muted-foreground",
              )}
              aria-hidden={true}
            />
            <span className="relative z-10">{item.label}</span>
            {typeof item.count === "number" ? (
              <span
                className={cn(
                  "relative z-10 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold",
                  active
                    ? "bg-primary/12 text-primary"
                    : "bg-background/70 text-muted-foreground",
                )}
              >
                {item.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function WorkspaceKpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "neutral",
  onClick,
  href,
  actionLabel,
  progressPct,
}: {
  label: string;
  value: React.ReactNode;
  hint: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  tone?: "eco" | "terracotta" | "neutral";
  onClick?: () => void;
  href?: string;
  actionLabel?: string;
  progressPct?: number;
}) {
  const toneClasses =
    tone === "eco"
      ? "border-eco/35 bg-eco-soft/65"
      : tone === "terracotta"
        ? "border-primary/30 bg-primary/[0.06]"
        : "border-border bg-card";

  const iconClasses =
    tone === "eco"
      ? "bg-eco/15 text-eco"
      : tone === "terracotta"
        ? "bg-primary/15 text-primary"
        : "bg-secondary text-foreground";

  const inner = (
    <div className="flex h-full flex-col justify-between gap-3 text-left">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-xl",
            iconClasses,
          )}
        >
          <Icon className="size-4" aria-hidden={true} />
        </span>
      </div>

      <div>
        <div className="font-mono text-2xl font-extrabold tracking-tight text-foreground">
          {value}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </div>

      {typeof progressPct === "number" ? (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-border/60">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
            transition={{ duration: 0.65, ease: WORKSPACE_EASE }}
            className={cn(
              "h-full rounded-full",
              tone === "eco"
                ? "bg-eco"
                : tone === "terracotta"
                  ? "bg-primary"
                  : "bg-foreground/70",
            )}
          />
        </div>
      ) : null}

      {(onClick || href) && actionLabel ? (
        <div className="flex items-center gap-1 text-xs font-semibold text-primary">
          <span>{actionLabel}</span>
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      ) : null}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          "group block w-full rounded-2xl border p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          toneClasses,
        )}
      >
        {inner}
      </Link>
    );
  }

  if (onClick) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.99 }}
        transition={WORKSPACE_SPRING}
        className={cn(
          "group w-full cursor-pointer rounded-2xl border p-5 shadow-xs transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          toneClasses,
        )}
      >
        {inner}
      </motion.button>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={WORKSPACE_SPRING}
      className={cn("rounded-2xl border p-5 shadow-xs", toneClasses)}
    >
      {inner}
    </motion.div>
  );
}

export function OrderStatusBadge({ status }: { status: string | null }) {
  const normalized = status ?? "Menunggu Pembayaran";
  const style =
    normalized === "Selesai / Diambil"
      ? "border-eco/35 bg-eco-soft text-eco"
      : normalized === "Diproses / Dikemas"
        ? "border-primary/35 bg-primary/12 text-primary"
        : "border-amber-500/35 bg-amber-500/12 text-amber-800 dark:text-amber-300";

  const dot =
    normalized === "Selesai / Diambil"
      ? "bg-eco"
      : normalized === "Diproses / Dikemas"
        ? "bg-primary"
        : "bg-amber-500";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
        style,
      )}
    >
      <span className={cn("size-1.5 rounded-full", dot)} aria-hidden="true" />
      <span>{normalized}</span>
    </span>
  );
}

export function WorkspaceSearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filters,
  activeFilter,
  onFilterChange,
  viewMode,
  onViewModeChange,
}: {
  searchValue: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder: string;
  filters?: { key: string; label: string; count?: number }[];
  activeFilter?: string;
  onFilterChange?: (key: string) => void;
  viewMode?: "grid" | "table";
  onViewModeChange?: (mode: "grid" | "table") => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card/70 p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="min-h-10 w-full rounded-xl border border-input bg-background pr-8 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {searchValue ? (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Hapus kata pencarian"
            className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {filters && filters.length > 0 && onFilterChange ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {filters.map((filter) => {
              const selected = activeFilter === filter.key;
              return (
                <button
                  key={filter.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onFilterChange(filter.key)}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  <span>{filter.label}</span>
                  {typeof filter.count === "number" ? (
                    <span
                      className={cn(
                        "font-mono text-[10px]",
                        selected ? "opacity-90" : "text-muted-foreground",
                      )}
                    >
                      {filter.count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}

        {viewMode && onViewModeChange ? (
          <div
            role="group"
            aria-label="Mode tampilan daftar"
            className="inline-flex items-center rounded-xl border border-border bg-background p-0.5"
          >
            <button
              type="button"
              aria-pressed={viewMode === "grid"}
              aria-label="Tampilan kartu visual"
              onClick={() => onViewModeChange("grid")}
              className={cn(
                "inline-flex size-9 items-center justify-center rounded-lg transition-colors",
                viewMode === "grid"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <LayoutGrid className="size-4" />
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "table"}
              aria-label="Tampilan tabel"
              onClick={() => onViewModeChange("table")}
              className={cn(
                "inline-flex size-9 items-center justify-center rounded-lg transition-colors",
                viewMode === "table"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <List className="size-4" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function VoucherTicketCard({
  kode,
  formattedPotongan,
  scopeLabel,
  onDelete,
}: {
  kode: string;
  formattedPotongan: string;
  scopeLabel: string;
  onDelete: () => void;
}) {
  const [copied, setCopied] = React.useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(kode);
      setCopied(true);
      toast.success(`Kode promo ${kode} disalin ke papan klip.`);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Tidak dapat menyalin kode secara otomatis.");
    }
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -2 }}
      transition={WORKSPACE_SPRING}
      className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-eco-soft px-2.5 py-0.5 text-[11px] font-bold text-eco">
            <Ticket className="size-3" aria-hidden="true" />
            {scopeLabel}
          </span>
          <p className="pt-1 font-mono text-xl font-extrabold tracking-wider text-foreground">
            {kode}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-xl border border-primary/25 bg-primary/10 px-3 py-1.5 font-mono text-sm font-bold text-primary">
          <Sparkles className="size-3.5" aria-hidden="true" />
          -{formattedPotongan}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-dashed border-border pt-3">
        <Button
          type="button"
          variant="outline"
          onClick={handleCopy}
          className="min-h-10 flex-1 gap-1.5 rounded-xl text-xs font-semibold"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-eco" aria-hidden="true" />
              <span>Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5" aria-hidden="true" />
              <span>Salin Kode</span>
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="destructive"
          onClick={onDelete}
          className="min-h-10 gap-1.5 rounded-xl px-3.5 text-xs font-semibold"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
          <span>Hapus</span>
        </Button>
      </div>
    </motion.article>
  );
}

export function PanelTabTransition({
  tabKey,
  children,
}: {
  tabKey: string;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={tabKey}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.22, ease: WORKSPACE_EASE }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
