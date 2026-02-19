"use client";

import type { MemberMilestone } from "@/types/database";
import { useTranslation } from "@/lib/language/useTranslation";

interface DevTimelineProps {
  milestones: MemberMilestone[];
}

const MILESTONE_COLORS: Record<string, string> = {
  joined: "bg-neon-blue border-neon-blue",
  first_action: "bg-neon-orange border-neon-orange",
  completed_step: "bg-green-500 border-green-500",
  first_commit: "bg-neon-orange border-neon-orange",
  onboarding_completed: "bg-neon-blue border-neon-blue shadow-[0_0_8px_rgba(var(--neon-blue),0.5)]",
};

const MILESTONE_BADGE_COLORS: Record<string, string> = {
  joined: "bg-neon-blue/10 text-neon-blue border-neon-blue/30",
  first_action: "bg-neon-orange/10 text-neon-orange border-neon-orange/30",
  completed_step: "bg-green-500/10 text-green-400 border-green-500/30",
  first_commit: "bg-neon-orange/10 text-neon-orange border-neon-orange/30",
  onboarding_completed: "bg-neon-blue/10 text-neon-blue border-neon-blue/30",
};

function formatRelativeTime(timestamp: string): string {
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const days = Math.floor(diffMs / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

export default function DevTimeline({ milestones }: DevTimelineProps) {
  const { t } = useTranslation();

  const MILESTONE_LABELS: Record<string, string> = {
    joined: t("devTimeline.joined"),
    first_action: t("devTimeline.firstAction"),
    completed_step: t("devTimeline.stepCompleted"),
    first_commit: t("devTimeline.firstCommit"),
    onboarding_completed: t("devTimeline.onboardingComplete"),
  };

  const sorted = [...milestones].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  return (
    <div className="relative ml-4 border-l-2 border-neon-blue/20 pl-8">
      {sorted.map((ms, i) => {
        const dotCls = MILESTONE_COLORS[ms.type] ?? "bg-muted border-muted";
        const badgeCls = MILESTONE_BADGE_COLORS[ms.type] ?? "bg-border/50 text-muted border-border";
        const label = MILESTONE_LABELS[ms.type] ?? ms.type;
        const date = new Date(ms.timestamp);
        const dateStr = date.toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        });
        const relative = formatRelativeTime(ms.timestamp);

        return (
          <div key={ms.id} className={`relative ${i < sorted.length - 1 ? "mb-8" : ""}`}>
            {/* Dot */}
            <div
              className={`absolute -left-[41px] top-1.5 h-3.5 w-3.5 rounded-full border-2 ${dotCls}`}
            />

            {/* Content */}
            <div className="rounded-xl border border-border bg-card p-4 transition-all hover:border-neon-blue/20">
              <div className="flex items-center justify-between gap-4">
                <span
                  className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] ${badgeCls}`}
                >
                  {label}
                </span>
                <span className="shrink-0 font-mono text-xs text-muted">
                  {relative}
                </span>
              </div>
              <p className="mt-2 font-mono text-sm font-medium text-foreground">
                {ms.description}
              </p>
              <p className="mt-1 font-mono text-xs text-muted">{dateStr}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
