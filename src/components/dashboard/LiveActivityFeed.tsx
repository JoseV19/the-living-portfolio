"use client";

import type { ActivityEvent } from "@/types/database";

interface LiveActivityFeedProps {
  events: ActivityEvent[];
}

const EVENT_VERBS: Record<string, string> = {
  analyzed_repo: "analyzed",
  completed_onboarding_step: "completed onboarding step",
  first_commit: "made first commit to",
  reviewed_documentation: "reviewed docs for",
};

function formatRelativeTime(timestamp: string): string {
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function LiveActivityFeed({ events }: LiveActivityFeedProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-4 flex items-center gap-2 font-mono text-lg font-semibold text-foreground">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
        </span>
        Live Activity
      </h3>

      {events.length === 0 ? (
        <div className="flex h-48 items-center justify-center text-muted">
          No recent activity.
        </div>
      ) : (
        <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
          {events.map((event) => (
            <div key={event.id} className="flex items-start gap-3">
              {/* Initials avatar */}
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neon-blue/10 font-mono text-xs font-bold text-neon-blue">
                {event.member_initials}
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1">
                <p className="font-mono text-sm leading-snug">
                  <span className="font-medium text-foreground">{event.member_name}</span>{" "}
                  <span className="text-muted">
                    {EVENT_VERBS[event.event_type] ?? event.event_type}
                  </span>
                  {event.repo_name && (
                    <>
                      {" "}
                      <span className="text-neon-blue">{event.repo_name}</span>
                    </>
                  )}
                </p>
                <p className="font-mono text-xs text-muted">
                  {formatRelativeTime(event.timestamp)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
