"use client";

import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { useChartColors } from "@/hooks/useChartColors";
import type { DevRepo } from "@/types/database";
import { useTranslation } from "@/lib/language/useTranslation";

interface DevReposProps {
  repos: DevRepo[];
}

const LANG_COLORS: Record<string, string> = {
  TypeScript: "bg-blue-400",
  JavaScript: "bg-yellow-400",
  Python: "bg-green-400",
  Go: "bg-cyan-400",
  Rust: "bg-orange-400",
  Java: "bg-red-400",
};

function formatRelativeTime(timestamp: string): string {
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const days = Math.floor(diffMs / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

function scoreBadge(score: number) {
  if (score >= 80) return "bg-green-500/10 text-green-400 border-green-500/30";
  if (score >= 50) return "bg-neon-orange/10 text-neon-orange border-neon-orange/30";
  return "bg-red-500/10 text-red-400 border-red-500/30";
}

export default function DevRepos({ repos }: DevReposProps) {
  const { t } = useTranslation();
  const colors = useChartColors();

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {repos.map((repo) => {
        const langDot = LANG_COLORS[repo.language] ?? "bg-muted";
        const sparkData = repo.activity_last_30_days.map((v) => ({ value: v }));
        const badgeCls = scoreBadge(repo.health_score);

        return (
          <div
            key={repo.name}
            className="rounded-xl border border-border bg-card p-5 transition-all hover:border-neon-blue/30"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${langDot}`} />
                <span className="font-mono text-sm font-semibold text-foreground">
                  {repo.name}
                </span>
              </div>
              <span
                className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${badgeCls}`}
              >
                {repo.health_score}
              </span>
            </div>

            {/* Description */}
            <p className="mt-2 font-mono text-xs text-muted line-clamp-2">
              {repo.description}
            </p>

            {/* Meta */}
            <div className="mt-3 flex items-center gap-3">
              <span className="font-mono text-[10px] text-muted">{repo.language}</span>
              <span className="font-mono text-[10px] text-muted">
                {t("common.lastActive")} {formatRelativeTime(repo.last_activity_at)}
              </span>
            </div>

            {/* Sparkline */}
            <div className="mt-3 h-12">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparkData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
                  <defs>
                    <linearGradient id={`spark-${repo.name}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={colors.neonBlue} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={colors.neonBlue} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={colors.neonBlue}
                    strokeWidth={1.5}
                    fill={`url(#spark-${repo.name})`}
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      })}
    </div>
  );
}
