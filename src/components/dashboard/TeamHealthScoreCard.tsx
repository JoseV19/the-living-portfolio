"use client";

import { HeartPulse } from "lucide-react";
import type { MemberHealthScore } from "@/types/database";

interface TeamHealthScoreCardProps {
  healthScores: MemberHealthScore[];
  onMemberClick?: (memberName: string) => void;
}

function scoreBadge(score: number) {
  if (score >= 80) return { cls: "bg-green-500/10 text-green-500 border-green-500/30", bar: "bg-green-500" };
  if (score >= 50) return { cls: "bg-yellow-500/10 text-yellow-500 border-yellow-500/30", bar: "bg-yellow-500" };
  return { cls: "bg-neon-orange/10 text-neon-orange border-neon-orange/30", bar: "bg-neon-orange" };
}

function statusLabel(status: string) {
  switch (status) {
    case "completed":
      return { text: "Completed", cls: "border-neon-blue/30 text-neon-blue bg-neon-blue/5" };
    case "in_progress":
      return { text: "In Progress", cls: "border-neon-orange/30 text-neon-orange bg-neon-orange/5" };
    default:
      return { text: "Not Started", cls: "border-border text-muted bg-border/20" };
  }
}

export default function TeamHealthScoreCard({
  healthScores,
  onMemberClick,
}: TeamHealthScoreCardProps) {
  const sorted = [...healthScores].sort((a, b) => a.health_score - b.health_score);
  const avg = sorted.length > 0
    ? Math.round(sorted.reduce((s, m) => s + m.health_score, 0) / sorted.length)
    : 0;
  const avgBadge = scoreBadge(avg);

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-mono text-lg font-semibold text-foreground">
          <HeartPulse className="h-5 w-5 text-neon-blue" />
          Team Health
        </h3>
        <span
          className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${avgBadge.cls}`}
        >
          Avg: {avg}
        </span>
      </div>

      <div className="space-y-3">
        {sorted.map((m) => {
          const badge = scoreBadge(m.health_score);
          const status = statusLabel(m.onboarding_status);

          return (
            <div key={m.member_name} className="rounded-lg border border-border p-3">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onMemberClick?.(m.member_name)}
                  className={`font-mono text-sm font-medium text-foreground ${
                    onMemberClick ? "cursor-pointer hover:text-neon-blue" : ""
                  }`}
                >
                  {m.member_name}
                </button>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${status.cls}`}
                  >
                    {status.text}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-xs font-bold ${badge.cls}`}
                  >
                    {m.health_score}
                  </span>
                </div>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-border/30">
                <div
                  className={`h-1.5 rounded-full transition-all duration-500 ${badge.bar}`}
                  style={{ width: `${m.health_score}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
