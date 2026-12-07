"use client";

import { useSyncExternalStore } from "react";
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
import type { ChartTimePoint } from "@/types/crm";

const emptySubscribe = () => () => {};

interface ActivityChartProps {
  title: string;
  subtitle: string;
  data: ChartTimePoint[];
  variant?: "area" | "bar";
  primaryKey?: "submitted" | "approved";
  secondaryKey?: "approved" | "underReview" | "clarification";
  primaryLabel?: string;
  secondaryLabel?: string;
}

export function ActivityChart({
  title,
  subtitle,
  data,
  variant = "area",
  primaryKey = "submitted",
  secondaryKey = "approved",
  primaryLabel = "Submitted",
  secondaryLabel = "Approved",
}: ActivityChartProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <div className="crm-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-[#171717]">
            {title}
          </h2>
          <p className="text-xs text-[#777777]">{subtitle}</p>
        </div>
        <div className="flex items-center gap-4 text-xs text-[#777777]">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#171717]" />
            {primaryLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-[#315FB8]" />
            {secondaryLabel}
          </span>
        </div>
      </div>

      <div className="mt-5 h-64 w-full">
        {!mounted ? (
          <div className="h-full w-full animate-pulse rounded-xl bg-[#F4F4F2]" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {variant === "area" ? (
              <AreaChart
                data={data}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="geaPrimaryFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#171717" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#171717" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="geaSecondaryFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#315FB8" stopOpacity={0.16} />
                    <stop offset="95%" stopColor="#315FB8" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECECE9" vertical={false} />
                <XAxis
                  dataKey="period"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#777777", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#777777", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #E8E8E6",
                    backgroundColor: "rgba(255,255,255,0.96)",
                    boxShadow: "0 8px 24px rgba(23,23,23,0.08)",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={primaryKey}
                  name={primaryLabel}
                  stroke="#171717"
                  strokeWidth={2}
                  fill="url(#geaPrimaryFill)"
                />
                <Area
                  type="monotone"
                  dataKey={secondaryKey}
                  name={secondaryLabel}
                  stroke="#315FB8"
                  strokeWidth={2}
                  fill="url(#geaSecondaryFill)"
                />
              </AreaChart>
            ) : (
              <BarChart
                data={data}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#ECECE9" vertical={false} />
                <XAxis
                  dataKey="period"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#777777", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#777777", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #E8E8E6",
                    backgroundColor: "rgba(255,255,255,0.96)",
                    boxShadow: "0 8px 24px rgba(23,23,23,0.08)",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey={primaryKey}
                  name={primaryLabel}
                  fill="#171717"
                  radius={[6, 6, 0, 0]}
                  barSize={14}
                />
                <Bar
                  dataKey={secondaryKey}
                  name={secondaryLabel}
                  fill="#315FB8"
                  radius={[6, 6, 0, 0]}
                  barSize={14}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
