"use client";

import type { DevTeamMember } from "@/types/database";
import { useTranslation } from "@/lib/language/useTranslation";

interface DevTeamDirectoryProps {
  members: DevTeamMember[];
  currentMemberName: string;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

export default function DevTeamDirectory({
  members,
  currentMemberName,
}: DevTeamDirectoryProps) {
  const { t } = useTranslation();

  function statusBadge(status: string) {
    switch (status) {
      case "completed":
        return { text: t("devTeam.completed"), cls: "bg-neon-blue/10 text-neon-blue border-neon-blue/30" };
      case "in_progress":
        return { text: t("devTeam.inProgress"), cls: "bg-neon-orange/10 text-neon-orange border-neon-orange/30" };
      default:
        return { text: t("devTeam.notStarted"), cls: "bg-border/50 text-muted border-border" };
    }
  }

  // Sort: mentor first, then by joined date
  const sorted = [...members].sort((a, b) => {
    if (a.is_mentor && !b.is_mentor) return -1;
    if (!a.is_mentor && b.is_mentor) return 1;
    return new Date(a.joined_at).getTime() - new Date(b.joined_at).getTime();
  });

  return (
    <div className="space-y-3">
      {sorted.map((m) => {
        const isCurrentUser = m.name === currentMemberName;
        const badge = statusBadge(m.onboarding_status);
        const initials = getInitials(m.name);
        const joinedDate = new Date(m.joined_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });

        return (
          <div
            key={m.name}
            className={`rounded-xl border p-4 transition-all ${
              m.is_mentor
                ? "border-neon-orange/30 bg-neon-orange/5"
                : "border-border bg-card"
            }`}
          >
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold ${
                  m.is_mentor
                    ? "bg-neon-orange/10 text-neon-orange"
                    : "bg-neon-blue/10 text-neon-blue"
                }`}
              >
                {initials}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-sm font-medium text-foreground">
                    {m.name}
                  </span>
                  {isCurrentUser && (
                    <span className="rounded-full bg-neon-blue/10 px-2 py-0.5 font-mono text-[10px] text-neon-blue">
                      {t("common.you")}
                    </span>
                  )}
                  {m.is_mentor && (
                    <span className="rounded-full border border-neon-orange/30 bg-neon-orange/10 px-2 py-0.5 font-mono text-[10px] font-bold text-neon-orange">
                      {t("devTeam.yourMentor")}
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[10px] text-muted">@{m.github_username}</span>
                  <span className="text-muted">·</span>
                  <span
                    className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] capitalize ${
                      m.role === "admin"
                        ? "bg-violet-500/10 text-violet-400 border-violet-500/30"
                        : "bg-border/50 text-muted border-border"
                    }`}
                  >
                    {m.role}
                  </span>
                  <span className="text-muted">·</span>
                  <span className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] ${badge.cls}`}>
                    {badge.text}
                  </span>
                </div>
              </div>

              {/* Joined date */}
              <div className="hidden shrink-0 sm:block">
                <p className="font-mono text-[10px] text-muted">{t("common.joined")}</p>
                <p className="font-mono text-xs text-foreground">{joinedDate}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
