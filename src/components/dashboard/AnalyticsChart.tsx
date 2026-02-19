"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { BookOpen, Users, Activity, TrendingUp, ArrowUp, ArrowDown } from "lucide-react";
import { useChartColors } from "@/hooks/useChartColors";
import type { AnalyticsRow } from "@/types/database";

interface AnalyticsChartProps {
  data: AnalyticsRow[];
  previousData?: AnalyticsRow[];
}

// Format date for X axis: "Feb 14"
function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function calcDelta(current: number, previous: number): number | undefined {
  if (previous === 0) return current > 0 ? 100 : undefined;
  return Math.round(((current - previous) / previous) * 100);
}

// Custom tooltip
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
          {entry.dataKey === "views_count" ? "Analyses" : "Active Members"}:{" "}
          <span className="font-bold">{entry.value.toLocaleString()}</span>
        </p>
      ))}
    </div>
  );
}

export default function AnalyticsChart({ data, previousData }: AnalyticsChartProps) {
  const colors = useChartColors();

  // Compute totals
  const totalViews = data.reduce((sum, d) => sum + d.views_count, 0);
  const totalVisitors = data.reduce((sum, d) => sum + d.unique_visitors, 0);
  const totalActions = data.reduce((sum, d) => {
    const activity = d.click_data?.repo_activity ?? {};
    return sum + Object.values(activity).reduce((a, b) => a + b, 0);
  }, 0);

  // Previous period totals
  const prevTotalViews = previousData?.reduce((sum, d) => sum + d.views_count, 0) ?? 0;
  const prevTotalVisitors = previousData?.reduce((sum, d) => sum + d.unique_visitors, 0) ?? 0;
  const prevTotalActions = previousData?.reduce((sum, d) => {
    const activity = d.click_data?.repo_activity ?? {};
    return sum + Object.values(activity).reduce((a, b) => a + b, 0);
  }, 0) ?? 0;

  // Trend: compare last 7 days vs previous 7 days
  const last7 = data.slice(-7).reduce((s, d) => s + d.views_count, 0);
  const prev7 = data.slice(-14, -7).reduce((s, d) => s + d.views_count, 0);
  const trend = prev7 > 0 ? Math.round(((last7 - prev7) / prev7) * 100) : 0;

  // Chart data with formatted labels
  const chartData = data.map((d) => ({
    date: formatDate(d.period_start),
    views_count: d.views_count,
    unique_visitors: d.unique_visitors,
  }));

  const hasPrevious = previousData && previousData.length > 0;

  const stats = [
    {
      label: "Repos Analyzed",
      value: totalViews.toLocaleString(),
      icon: BookOpen,
      accent: false,
      delta: hasPrevious ? calcDelta(totalViews, prevTotalViews) : undefined,
    },
    {
      label: "Active Members",
      value: totalVisitors.toLocaleString(),
      icon: Users,
      accent: false,
      delta: hasPrevious ? calcDelta(totalVisitors, prevTotalVisitors) : undefined,
    },
    {
      label: "Onboarding Actions",
      value: totalActions.toLocaleString(),
      icon: Activity,
      accent: false,
      delta: hasPrevious ? calcDelta(totalActions, prevTotalActions) : undefined,
    },
    {
      label: "7d Trend",
      value: `${trend >= 0 ? "+" : ""}${trend}%`,
      icon: TrendingUp,
      accent: trend > 0,
      delta: undefined,
    },
  ];

  return (
    <section className="space-y-6">
      {/* ── Stat Cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="group rounded-xl border border-border bg-card p-4 transition-all duration-300 hover:border-neon-blue/40 hover:shadow-glow-blue"
          >
            <div className="mb-2 flex items-center gap-2 text-muted">
              <stat.icon className="h-4 w-4" />
              <span className="text-xs uppercase tracking-wider">
                {stat.label}
              </span>
            </div>
            <p
              className={`font-mono text-2xl font-bold ${
                stat.accent
                  ? "text-neon-orange text-glow-orange"
                  : "text-neon-blue text-glow-blue"
              }`}
            >
              {stat.value}
            </p>
            {stat.delta !== undefined && (
              <p
                className={`mt-1 flex items-center gap-1 font-mono text-xs ${
                  stat.delta > 0
                    ? "text-neon-blue"
                    : stat.delta < 0
                    ? "text-neon-orange"
                    : "text-muted"
                }`}
              >
                {stat.delta > 0 ? (
                  <ArrowUp className="h-3 w-3" />
                ) : stat.delta < 0 ? (
                  <ArrowDown className="h-3 w-3" />
                ) : null}
                <span>
                  {stat.delta > 0 ? "+" : ""}
                  {stat.delta}%
                </span>
                <span className="text-muted">vs prev {data.length}d</span>
              </p>
            )}
          </div>
        ))}
      </div>

      {/* ── Area Chart ─────────────────────────────────────── */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="mb-4 font-mono text-lg font-semibold text-foreground">
          Onboarding Activity
          <span className="ml-2 text-sm font-normal text-muted">
            Last {data.length} days
          </span>
        </h3>

        {data.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-muted">
            No activity data yet. Connect repos to start tracking.
          </div>
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="glowBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colors.neonBlue} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={colors.neonBlue} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="glowOrange" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colors.neonOrange} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={colors.neonOrange} stopOpacity={0} />
                  </linearGradient>
                </defs>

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
                />
                <YAxis
                  tick={{ fill: colors.muted, fontSize: 11, fontFamily: "monospace" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />

                {/* Analyses area */}
                <Area
                  type="monotone"
                  dataKey="views_count"
                  stroke={colors.neonBlue}
                  strokeWidth={2}
                  fill="url(#glowBlue)"
                  dot={false}
                  activeDot={{
                    r: 5,
                    stroke: colors.neonBlue,
                    strokeWidth: 2,
                    fill: colors.background,
                  }}
                />

                {/* Active members area */}
                <Area
                  type="monotone"
                  dataKey="unique_visitors"
                  stroke={colors.neonOrange}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  fill="url(#glowOrange)"
                  dot={false}
                  activeDot={{
                    r: 4,
                    stroke: colors.neonOrange,
                    strokeWidth: 2,
                    fill: colors.background,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Legend */}
        <div className="mt-3 flex items-center gap-6 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 rounded bg-neon-blue" />
            Analyses
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 rounded border-t border-dashed border-neon-orange" />
            Active Members
          </span>
        </div>
      </div>
    </section>
  );
}
