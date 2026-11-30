"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface WasteChartDatum {
  tanggalLabel: string;
  lokasi: string;
  totalKg: number;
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
  const isDark = mounted && resolvedTheme === "dark";

  const axisColor = isDark ? "#A7B4AA" : "#48544B";
  const gridColor = isDark ? "#2A362E" : "#D5DCD0";
  const barPrimary = isDark ? "#EE8354" : "#A83E14";
  const barSecondary = isDark ? "#6EE7A0" : "#143628";
  const tooltipBg = isDark ? "#1B241F" : "#111A14";
  const tooltipText = "#EFF3EE";
  const tooltipBorder = isDark ? "#425247" : "#143628";

  if (!mounted) {
    return (
      <div
        className="h-[280px] w-full animate-pulse rounded-lg bg-muted/60"
        aria-label="Memuat grafik Drop-Point Utama UPJ"
      />
    );
  }

  return (
    <div
      className="h-[280px] w-full"
      role="img"
      aria-label="Grafik batang akumulasi limbah kayu di Drop-Point Utama UPJ dalam kilogram"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 12, right: 16, left: -8, bottom: 8 }}
        >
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
                ? "rgba(238, 131, 84, 0.08)"
                : "rgba(20, 54, 40, 0.06)",
            }}
            contentStyle={{
              backgroundColor: tooltipBg,
              borderColor: tooltipBorder,
              borderRadius: "8px",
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
              "Volume Tercatat",
            ]}
            labelFormatter={(_label, payload) => {
              const row = payload?.[0]?.payload as WasteChartDatum | undefined;
              return row ? `${row.lokasi} (${row.tanggalLabel})` : "";
            }}
          />
          <Bar dataKey="totalKg" radius={[6, 6, 0, 0]} maxBarSize={68}>
            {data.map((entry, idx) => (
              <Cell
                key={`${entry.tanggalLabel}-${idx}`}
                fill={idx === data.length - 1 ? barPrimary : barSecondary}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
