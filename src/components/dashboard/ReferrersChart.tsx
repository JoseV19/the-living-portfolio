"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { CheckCircle2, XCircle, MinusCircle } from "lucide-react";
import { useChartColors } from "@/hooks/useChartColors";
import type { AnalyticsRow, RepoHealth } from "@/types/database";

interface ReferrersChartProps {
  data: AnalyticsRow[];
  repos?: RepoHealth[];
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-neon-blue/30 bg-card px-4 py-3 shadow-glow-blue">
      <p className="mb-1 font-mono text-xs text-muted">{label}</p>
      <p className="font-mono text-sm text-neon-blue">
        Actions: <span className="font-bold">{payload[0].value.toLocaleString()}</span>
      </p>
    </div>
  );
}

export default function ReferrersChart({ data, repos }: ReferrersChartProps) {
  const colors = useChartColors();

  // Aggregate repo activity across all rows
  const totals: Record<string, number> = {};
  for (const row of data) {
    const repoData = row.click_data?.repo_activity ?? {};
    for (const [repo, count] of Object.entries(repoData)) {
      totals[repo] = (totals[repo] ?? 0) + count;
    }
  }

  // Sort descending and take top 5
  const chartData = Object.entries(totals)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([repo, actions]) => ({ repo, actions }));

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-4 font-mono text-lg font-semibold text-foreground">
        Most Active Repos
      </h3>

      {chartData.length === 0 ? (
        <div className="flex h-48 items-center justify-center text-muted">
          No repo activity data yet.
        </div>
      ) : (
        <>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
              >
                <XAxis
                  type="number"
                  tick={{
                    fill: colors.muted,
                    fontSize: 11,
                    fontFamily: "monospace",
                  }}
                  axisLine={{ stroke: colors.border }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="repo"
                  width={120}
                  tick={{
                    fill: colors.muted,
                    fontSize: 11,
                    fontFamily: "monospace",
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: colors.neonBlue, fillOpacity: 0.05 }}
                />
                <Bar
                  dataKey="actions"
                  fill={colors.neonBlue}
                  radius={[0, 4, 4, 0]}
                  barSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Repo Health Badges */}
          {repos && repos.length > 0 && (
            <div className="mt-4 space-y-2 border-t border-border pt-4">
              <p className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">
                Repo Health
              </p>
              {chartData.map(({ repo }) => {
                const health = repos.find((r) => r.repo_name === repo);
                if (!health) return null;

                return (
                  <div key={repo} className="flex items-center justify-between">
                    <span className="font-mono text-xs text-muted">{repo}</span>
                    <div className="flex items-center gap-2">
                      {/* Doc coverage badge */}
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          health.doc_coverage_percent >= 80
                            ? "bg-neon-blue/10 text-neon-blue"
                            : health.doc_coverage_percent >= 50
                            ? "bg-neon-orange/10 text-neon-orange"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {health.doc_coverage_percent}% docs
                      </span>
                      {/* CI status badge */}
                      <span
                        className={`flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          health.ci_status === "passing"
                            ? "bg-neon-blue/10 text-neon-blue"
                            : health.ci_status === "failing"
                            ? "bg-red-500/10 text-red-400"
                            : "bg-border text-muted"
                        }`}
                      >
                        {health.ci_status === "passing" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : health.ci_status === "failing" ? (
                          <XCircle className="h-3 w-3" />
                        ) : (
                          <MinusCircle className="h-3 w-3" />
                        )}
                        CI
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
