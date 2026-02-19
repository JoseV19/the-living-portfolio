"use client";

import { AlertTriangle, Clock, CheckCircle, UserX } from "lucide-react";
import type { TeamMember } from "@/types/database";

interface StaleMembersAlertProps {
  members: TeamMember[];
  onMemberClick?: (memberName: string) => void;
}

export default function StaleMembersAlert({ members, onMemberClick }: StaleMembersAlertProps) {
  const now = Date.now();
  const STALE_THRESHOLD_DAYS = 7;

  const staleMembers = members
    .map((m) => {
      const daysInactive = Math.floor((now - new Date(m.last_active_at).getTime()) / 86400000);
      return { ...m, daysInactive };
    })
    .filter((m) => m.daysInactive > STALE_THRESHOLD_DAYS)
    .sort((a, b) => b.daysInactive - a.daysInactive);

  const statusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return { text: "Completed", cls: "border-neon-blue/30 text-neon-blue bg-neon-blue/5" };
      case "in_progress":
        return { text: "In Progress", cls: "border-neon-orange/30 text-neon-orange bg-neon-orange/5" };
      default:
        return { text: "Not Started", cls: "border-border text-muted bg-border/20" };
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-4 flex items-center gap-2 font-mono text-lg font-semibold text-foreground">
        {staleMembers.length > 0 ? (
          <AlertTriangle className="h-5 w-5 text-neon-orange" />
        ) : (
          <CheckCircle className="h-5 w-5 text-neon-blue" />
        )}
        Stale Members
        {staleMembers.length > 0 && (
          <span className="rounded-full bg-neon-orange/10 px-2 py-0.5 font-mono text-xs text-neon-orange">
            {staleMembers.length}
          </span>
        )}
      </h3>

      {staleMembers.length === 0 ? (
        <div className="flex h-48 flex-col items-center justify-center gap-2 text-muted">
          <CheckCircle className="h-8 w-8 text-neon-blue" />
          <p className="font-mono text-sm">All members active in the last 7 days</p>
        </div>
      ) : (
        <div className="space-y-3">
          {staleMembers.map((member) => {
            const status = statusLabel(member.onboarding_status);

            return (
              <div
                key={member.id}
                className="rounded-lg border border-neon-orange/20 bg-neon-orange/5 p-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UserX className="h-4 w-4 text-neon-orange" />
                    <button
                      type="button"
                      onClick={() => onMemberClick?.(member.name)}
                      className={`font-mono text-sm font-medium text-foreground ${onMemberClick ? "cursor-pointer hover:text-neon-blue" : ""}`}
                    >
                      {member.name}
                    </button>
                  </div>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${status.cls}`}
                  >
                    {status.text}
                  </span>
                </div>
                <div className="ml-6 mt-1 flex items-center gap-1 text-xs text-muted">
                  <Clock className="h-3 w-3" />
                  <span>Inactive for {member.daysInactive} days</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
