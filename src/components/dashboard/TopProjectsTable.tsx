"use client";

import type { AnalyticsRow } from "@/types/database";

interface TopProjectsTableProps {
  data: AnalyticsRow[];
  onMemberClick?: (memberName: string) => void;
}

export default function TopProjectsTable({ data, onMemberClick }: TopProjectsTableProps) {
  // Aggregate member activity across all rows
  const totals: Record<string, number> = {};
  for (const row of data) {
    const members = row.click_data?.member_activity ?? {};
    for (const [member, count] of Object.entries(members)) {
      totals[member] = (totals[member] ?? 0) + count;
    }
  }

  // Sort descending
  const sorted = Object.entries(totals).sort(([, a], [, b]) => b - a);
  const maxActions = sorted.length > 0 ? sorted[0][1] : 1;

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-4 font-mono text-lg font-semibold text-foreground">
        Most Productive Members
      </h3>

      {sorted.length === 0 ? (
        <div className="flex h-48 items-center justify-center text-muted">
          No member activity data yet.
        </div>
      ) : (
        <div className="space-y-4">
          {sorted.map(([member, actions], index) => {
            const percentage = (actions / maxActions) * 100;

            return (
              <div key={member}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-right font-mono text-sm text-muted">
                      {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => onMemberClick?.(member)}
                      className={`font-mono text-sm text-foreground ${onMemberClick ? "cursor-pointer hover:text-neon-blue" : ""}`}
                    >
                      {member}
                    </button>
                  </div>
                  <span className="font-mono font-bold text-neon-blue">
                    {actions.toLocaleString()}
                  </span>
                </div>
                {/* Progress bar */}
                <div className="ml-8 mt-1.5 h-1 rounded-full bg-neon-blue/20">
                  <div
                    className="h-1 rounded-full bg-neon-blue transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
