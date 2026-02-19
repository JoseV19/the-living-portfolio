"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import { useChartColors } from "@/hooks/useChartColors";
import type { BurndownSnapshot } from "@/types/database";

interface OnboardingBurndownChartProps {
  burndown: BurndownSnapshot[];
  targetDate: string;
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; dataKey: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-neon-blue/30 bg-card px-4 py-3 shadow-glow-blue">
      <p className="mb-1 font-mono text-xs text-muted">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="font-mono text-sm text-neon-blue">
          {entry.dataKey === "remaining_count" ? "Actual" : "Ideal"}:{" "}
          <span className="font-bold">{entry.value}</span>
        </p>
      ))}
    </div>
  );
}

export default function OnboardingBurndownChart({
  burndown,
  targetDate,
}: OnboardingBurndownChartProps) {
  const colors = useChartColors();

  const chartData = burndown.map((s) => ({
    date: formatDate(s.date),
    rawDate: s.date,
    remaining_count: s.remaining_count,
    ideal_remaining: s.ideal_remaining,
  }));

  const targetLabel = formatDate(targetDate);

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-4 font-mono text-lg font-semibold text-foreground">
        Onboarding Burndown
      </h3>

      {burndown.length === 0 ? (
        <div className="flex h-48 items-center justify-center text-muted">
          No burndown data yet.
        </div>
      ) : (
        <>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={colors.border}
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fill: colors.muted, fontSize: 11, fontFamily: "monospace" }}
                  axisLine={{ stroke: colors.border }}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fill: colors.muted, fontSize: 11, fontFamily: "monospace" }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />

                <ReferenceLine
                  x={targetLabel}
                  stroke={colors.neonOrange}
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  label={{
                    value: "Target",
                    fill: colors.neonOrange,
                    fontSize: 11,
                    fontFamily: "monospace",
                    position: "insideTopRight",
                  }}
                />

                {/* Ideal line */}
                <Line
                  type="monotone"
                  dataKey="ideal_remaining"
                  stroke={colors.muted}
                  strokeDasharray="5 5"
                  strokeWidth={1.5}
                  dot={false}
                />

                {/* Actual line */}
                <Line
                  type="stepAfter"
                  dataKey="remaining_count"
                  stroke={colors.neonBlue}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{
                    r: 4,
                    stroke: colors.neonBlue,
                    strokeWidth: 2,
                    fill: colors.background,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="mt-3 flex items-center gap-6 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 rounded bg-neon-blue" />
              Actual
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 rounded border-t border-dashed border-muted" />
              Ideal
            </span>
          </div>
        </>
      )}
    </div>
  );
}
