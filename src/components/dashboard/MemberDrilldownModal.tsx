"use client";

import { X } from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
} from "recharts";
import { useChartColors } from "@/hooks/useChartColors";
import type { TeamMember, AnalyticsRow, ActivityEvent, MemberMilestone } from "@/types/database";

interface MemberDrilldownModalProps {
  member: TeamMember;
  dailyData: AnalyticsRow[];
  activityFeed: ActivityEvent[];
  milestones?: MemberMilestone[];
  onClose: () => void;
}

const EVENT_VERBS: Record<string, string> = {
  analyzed_repo: "analyzed",
  completed_onboarding_step: "completed onboarding step",
  first_commit: "first commit to",
  reviewed_documentation: "reviewed docs for",
};

function formatRelativeTime(timestamp: string): string {
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function statusBadge(status: string) {
  switch (status) {
    case "completed":
      return { text: "Completed", cls: "bg-neon-blue/10 text-neon-blue border-neon-blue/30" };
    case "in_progress":
      return { text: "In Progress", cls: "bg-neon-orange/10 text-neon-orange border-neon-orange/30" };
    default:
      return { text: "Not Started", cls: "bg-border/50 text-muted border-border" };
  }
}

const MILESTONE_COLORS: Record<string, string> = {
  joined: "bg-neon-blue border-neon-blue",
  first_action: "bg-neon-orange border-neon-orange",
  completed_step: "bg-green-500 border-green-500",
  first_commit: "bg-neon-orange border-neon-orange",
  onboarding_completed: "bg-neon-blue border-neon-blue shadow-glow-blue",
};

export default function MemberDrilldownModal({
  member,
  dailyData,
  activityFeed,
  milestones,
  onClose,
}: MemberDrilldownModalProps) {
  const colors = useChartColors();

  // Days since joined
  const daysSinceJoined = Math.floor(
    (Date.now() - new Date(member.joined_at).getTime()) / 86400000
  );

  // Time to first action
  let timeToFirstAction = "N/A";
  if (member.first_action_at) {
    const diffH = Math.floor(
      (new Date(member.first_action_at).getTime() - new Date(member.joined_at).getTime()) / 3600000
    );
    timeToFirstAction = diffH < 24 ? `${diffH}h` : `${(diffH / 24).toFixed(1)}d`;
  }

  // Sparkline: last 30 days of this member's activity
  const last30 = dailyData.slice(-30);
  const sparklineData = last30.map((d) => ({
    value: d.click_data?.member_activity?.[member.name] ?? 0,
  }));

  // Top repos: aggregate repo activity weighted by this member's proportion
  const repoTotals: Record<string, number> = {};
  for (const row of dailyData) {
    const memberAct = row.click_data?.member_activity?.[member.name] ?? 0;
    const totalMemberAct = Object.values(row.click_data?.member_activity ?? {}).reduce(
      (a, b) => a + b,
      0
    );
    if (totalMemberAct === 0 || memberAct === 0) continue;
    const weight = memberAct / totalMemberAct;
    for (const [repo, count] of Object.entries(row.click_data?.repo_activity ?? {})) {
      repoTotals[repo] = (repoTotals[repo] ?? 0) + Math.round(count * weight);
    }
  }
  const topRepos = Object.entries(repoTotals)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);
  const maxRepoCount = topRepos.length > 0 ? topRepos[0][1] : 1;

  // Recent actions (last 5 for this member)
  const memberEvents = activityFeed
    .filter((e) => e.member_name === member.name)
    .slice(0, 5);

  const badge = statusBadge(member.onboarding_status);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-background p-6">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-mono text-lg font-bold text-foreground">{member.name}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-card hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stats grid */}
        <div className="mb-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-border bg-card p-3">
            <p className="font-mono text-xs text-muted">Total Actions</p>
            <p className="font-mono text-xl font-bold text-neon-blue text-glow-blue">
              {member.total_actions}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-3">
            <p className="font-mono text-xs text-muted">Days Since Joined</p>
            <p className="font-mono text-xl font-bold text-foreground">{daysSinceJoined}</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-3">
            <p className="mb-1 font-mono text-xs text-muted">Status</p>
            <span
              className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-xs ${badge.cls}`}
            >
              {badge.text}
            </span>
          </div>
          <div className="rounded-lg border border-border bg-card p-3">
            <p className="font-mono text-xs text-muted">Time to First Action</p>
            <p className="font-mono text-xl font-bold text-neon-orange">{timeToFirstAction}</p>
          </div>
        </div>

        {/* Sparkline */}
        <div className="mb-4 rounded-lg border border-border bg-card p-3">
          <p className="mb-1 font-mono text-xs text-muted">Activity — Last 30 days</p>
          <div className="h-16">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
                <defs>
                  <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colors.neonBlue} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={colors.neonBlue} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={colors.neonBlue}
                  strokeWidth={1.5}
                  fill="url(#sparkGrad)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top repos */}
        {topRepos.length > 0 && (
          <div className="mb-4">
            <p className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">
              Top Repos
            </p>
            <div className="space-y-2">
              {topRepos.map(([repo, count]) => (
                <div key={repo}>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-foreground">{repo}</span>
                    <span className="font-mono text-xs font-bold text-neon-blue">{count}</span>
                  </div>
                  <div className="mt-1 h-1 rounded-full bg-neon-blue/10">
                    <div
                      className="h-1 rounded-full bg-neon-blue"
                      style={{ width: `${(count / maxRepoCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent actions */}
        {memberEvents.length > 0 && (
          <div className="mb-4">
            <p className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">
              Recent Actions
            </p>
            <div className="space-y-2">
              {memberEvents.map((evt) => (
                <div key={evt.id} className="flex items-center justify-between">
                  <p className="font-mono text-xs text-muted">
                    {EVENT_VERBS[evt.event_type] ?? evt.event_type}
                    {evt.repo_name && (
                      <span className="ml-1 text-neon-blue">{evt.repo_name}</span>
                    )}
                  </p>
                  <span className="font-mono text-xs text-muted">
                    {formatRelativeTime(evt.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timeline */}
        {milestones && milestones.filter((ms) => ms.member_name === member.name).length > 0 && (
          <div className="mb-4">
            <p className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">
              Timeline
            </p>
            <div className="relative ml-2 border-l-2 border-neon-blue/20 pl-4">
              {milestones
                .filter((ms) => ms.member_name === member.name)
                .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
                .map((ms) => {
                  const dotCls = MILESTONE_COLORS[ms.type] ?? "bg-muted border-muted";
                  const date = new Date(ms.timestamp);
                  const dateStr = date.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  });
                  return (
                    <div key={ms.id} className="relative mb-3 last:mb-0">
                      <div
                        className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 ${dotCls}`}
                      />
                      <div className="flex items-center justify-between">
                        <p className="font-mono text-xs text-foreground">
                          {ms.description}
                        </p>
                        <span className="shrink-0 font-mono text-[10px] text-muted">
                          {dateStr}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Close button */}
        <button
          onClick={onClose}
          className="w-full rounded-lg border border-border bg-card px-4 py-2 font-mono text-sm text-foreground transition-all hover:bg-card/80"
        >
          Done
        </button>
      </div>
    </div>
  );
}
