"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { motion } from "motion/react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface WasteChartDatum {
  tanggalLabel: string;
  lokasi: string;
  totalKg: number;
  cumulativeKg: number;
}

function useIsMounted() {
  return React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export function WasteChart({ data }: { data: WasteChartDatum[] }) {
  const { resolvedTheme } = useTheme();
  const mounted = useIsMounted();
  const [chartMode, setChartMode] = React.useState<"bar" | "trend">("bar");
  const isDark = mounted && resolvedTheme === "dark";

  const axisColor = isDark ? "#B5AA9B" : "#574F46";
  const gridColor = isDark ? "#332C25" : "#E3D9C7";
  const pineTop = isDark ? "#4FD19E" : "#165B44";
  const pineBottom = isDark ? "#1B6B4F" : "#0F3D2D";
  const terraAccent = isDark ? "#EE7B54" : "#A83E1B";
  const tooltipBg = isDark ? "#211C18" : "#191613";
  const tooltipText = "#F3EDE2";
  const tooltipBorder = isDark ? "#463D34" : "#3A332C";

  if (!mounted) {
    return (
      <div
        className="h-[280px] w-full animate-pulse rounded-xl bg-muted/70 sm:h-[310px]"
        aria-label="Memuat grafik Drop-Point Utama UPJ"
      />
    );
  }

  return (
    <div className="space-y-4">
      <div
        className="inline-flex rounded-xl border border-border bg-secondary/70 p-1"
        role="group"
        aria-label="Pilih tampilan grafik volume kayu"
      >
        {(
          [
            { key: "bar", label: "Per Tanggal (Kg)" },
            { key: "trend", label: "Tren Kumulatif" },
          ] as const
        ).map((tab) => {
          const active = chartMode === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setChartMode(tab.key)}
              aria-pressed={active}
              className={`relative min-h-9 rounded-lg px-3 text-xs font-semibold transition-colors ${
                active
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="waste-chart-mode"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-primary"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div
        className="h-[220px] w-full sm:h-[280px] lg:h-[320px]"
        role="img"
        aria-label="Grafik akumulasi limbah kayu di Drop-Point Utama UPJ dalam kilogram"
      >
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === "bar" ? (
            <BarChart
              data={data}
              margin={{ top: 10, right: 12, left: -12, bottom: 6 }}
            >
              <defs>
                <linearGradient id="timberBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={pineTop} stopOpacity={1} />
                  <stop offset="100%" stopColor={pineBottom} stopOpacity={0.92} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={gridColor}
              />
              <XAxis
                dataKey="tanggalLabel"
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                unit=" Kg"
              />
              <Tooltip
                cursor={{
                  fill: isDark
                    ? "rgba(79, 209, 158, 0.08)"
                    : "rgba(22, 91, 68, 0.06)",
                }}
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: "10px",
                  color: tooltipText,
                  fontSize: "13px",
                  padding: "10px 12px",
                }}
                labelStyle={{
                  color: tooltipText,
                  fontWeight: 700,
                  marginBottom: "4px",
                }}
                itemStyle={{ color: tooltipText }}
                formatter={(value) => [
                  `${Number(value ?? 0).toLocaleString("id-ID", {
                    maximumFractionDigits: 1,
                  })} Kg`,
                  "Volume Masuk",
                ]}
                labelFormatter={(_label, payload) => {
                  const row = payload?.[0]?.payload as
                    | WasteChartDatum
                    | undefined;
                  return row ? `${row.lokasi} (${row.tanggalLabel})` : "";
                }}
              />
              <Bar
                dataKey="totalKg"
                fill="url(#timberBarGrad)"
                radius={[8, 8, 0, 0]}
                maxBarSize={68}
              />
            </BarChart>
          ) : (
            <AreaChart
              data={data}
              margin={{ top: 10, right: 12, left: -12, bottom: 6 }}
            >
              <defs>
                <linearGradient id="timberAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={terraAccent} stopOpacity={0.34} />
                  <stop offset="100%" stopColor={terraAccent} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={gridColor}
              />
              <XAxis
                dataKey="tanggalLabel"
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                unit=" Kg"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: "10px",
                  color: tooltipText,
                  fontSize: "13px",
                  padding: "10px 12px",
                }}
                labelStyle={{
                  color: tooltipText,
                  fontWeight: 700,
                  marginBottom: "4px",
                }}
                itemStyle={{ color: tooltipText }}
                formatter={(value) => [
                  `${Number(value ?? 0).toLocaleString("id-ID", {
                    maximumFractionDigits: 1,
                  })} Kg`,
                  "Akumulasi Total",
                ]}
                labelFormatter={(_label, payload) => {
                  const row = payload?.[0]?.payload as
                    | WasteChartDatum
                    | undefined;
                  return row ? `${row.lokasi} (${row.tanggalLabel})` : "";
                }}
              />
              <Area
                type="monotone"
                dataKey="cumulativeKg"
                stroke={terraAccent}
                strokeWidth={2.5}
                fill="url(#timberAreaGrad)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
