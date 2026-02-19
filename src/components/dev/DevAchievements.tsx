"use client";

import { useTranslation } from "@/lib/language/useTranslation";
import {
  LogIn,
  Monitor,
  BookOpen,
  GitCommit,
  Eye,
  GitPullRequest,
  Bug,
  Zap,
  Users,
  GraduationCap,
  Lock,
  Trophy,
} from "lucide-react";
import type { Achievement } from "@/types/database";

interface DevAchievementsProps {
  achievements: Achievement[];
}

const ICON_MAP: Record<string, typeof LogIn> = {
  LogIn,
  Monitor,
  BookOpen,
  GitCommit,
  Eye,
  GitPullRequest,
  Bug,
  Zap,
  Users,
  GraduationCap,
};

export default function DevAchievements({ achievements }: DevAchievementsProps) {
  const { t } = useTranslation();
  const earned = achievements.filter((a) => a.earned);
  const locked = achievements.filter((a) => !a.earned);

  return (
    <div className="space-y-8">
      {/* Summary */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-sm font-medium text-foreground">
              <Trophy className="mr-2 inline-block h-4 w-4 text-neon-orange" />
              {earned.length} {t("devAchievements.of")} {achievements.length} {t("devAchievements.badgesEarned")}
            </p>
          </div>
          <span className="font-mono text-2xl font-bold text-neon-orange">
            {Math.round((earned.length / achievements.length) * 100)}%
          </span>
        </div>
        <div className="mt-3 h-2 rounded-full bg-neon-orange/10">
          <div
            className="h-2 rounded-full bg-neon-orange transition-all"
            style={{ width: `${(earned.length / achievements.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Earned Badges */}
      {earned.length > 0 && (
        <div>
          <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">
            {t("devAchievements.earned")}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {earned.map((badge) => {
              const Icon = ICON_MAP[badge.icon_name] ?? Trophy;
              const earnedDate = badge.earned_at
                ? new Date(badge.earned_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })
                : "";

              return (
                <div
                  key={badge.id}
                  className="rounded-xl border border-neon-orange/30 bg-neon-orange/5 p-4 transition-all hover:border-neon-orange/50"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neon-orange/10">
                      <Icon className="h-5 w-5 text-neon-orange" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-mono text-sm font-semibold text-foreground">
                          {badge.title}
                        </p>
                        <span className="font-mono text-[10px] text-muted">{earnedDate}</span>
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-muted">{badge.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Locked Badges */}
      {locked.length > 0 && (
        <div>
          <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">
            {t("devAchievements.inProgress")}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {locked.map((badge) => {
              const Icon = ICON_MAP[badge.icon_name] ?? Lock;
              const percent =
                badge.max_progress > 0
                  ? Math.round((badge.progress / badge.max_progress) * 100)
                  : 0;

              return (
                <div
                  key={badge.id}
                  className="rounded-xl border border-border bg-card p-4 opacity-80"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-border/30">
                      <Icon className="h-5 w-5 text-muted" />
                    </div>
                    <div className="flex-1">
                      <p className="font-mono text-sm font-semibold text-foreground">
                        {badge.title}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-muted">{badge.description}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 flex-1 rounded-full bg-border/30">
                          <div
                            className="h-1.5 rounded-full bg-neon-blue transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-muted">
                          {badge.progress}/{badge.max_progress}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
