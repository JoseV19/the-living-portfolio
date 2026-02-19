"use client";

import { Target, AlertTriangle } from "lucide-react";
import type { OnboardingGoal } from "@/types/database";

interface GoalsTargetsCardProps {
  goal: OnboardingGoal;
}

function formatDate(dateStr: string) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function GoalsTargetsCard({ goal }: GoalsTargetsCardProps) {
  const isOverdue = goal.days_remaining <= 0;
  const projectedIsLate =
    goal.projected_completion_date && goal.projected_completion_date > goal.target_date;

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-4 flex items-center gap-2 font-mono text-lg font-semibold text-foreground">
        <Target className="h-5 w-5 text-neon-blue" />
        Onboarding Goal
      </h3>

      <p className="mb-4 font-mono text-sm text-muted">
        Goal: {goal.target_completion_percent}% onboarding by{" "}
        <span className="text-foreground">{formatDate(goal.target_date)}</span>
      </p>

      {/* Progress bar */}
      <div className="mb-2">
        <div className="h-3 w-full rounded-full bg-neon-blue/10">
          <div
            className="h-3 rounded-full bg-neon-blue transition-all duration-700"
            style={{ width: `${Math.min(goal.current_completion_percent, 100)}%` }}
          />
        </div>
        <p className="mt-1 font-mono text-sm text-neon-blue text-glow-blue">
          {goal.current_completion_percent}% complete
        </p>
      </div>

      {/* Stats */}
      <div className="mt-4 flex gap-4">
        <div className="flex-1 rounded-lg border border-border bg-background/50 p-3">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">
            Days Remaining
          </p>
          <p
            className={`font-mono text-2xl font-bold ${
              isOverdue
                ? "text-neon-orange text-glow-orange"
                : "text-neon-blue text-glow-blue"
            }`}
          >
            {isOverdue ? "Overdue" : goal.days_remaining}
          </p>
        </div>

        <div className="flex-1 rounded-lg border border-border bg-background/50 p-3">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">
            Projected Completion
          </p>
          {goal.projected_completion_date ? (
            <div className="flex items-center gap-1.5">
              {projectedIsLate && <AlertTriangle className="h-4 w-4 text-neon-orange" />}
              <p
                className={`font-mono text-sm font-bold ${
                  projectedIsLate ? "text-neon-orange" : "text-neon-blue"
                }`}
              >
                {formatDate(goal.projected_completion_date)}
              </p>
            </div>
          ) : (
            <p className="font-mono text-sm text-muted">N/A</p>
          )}
        </div>
      </div>
    </div>
  );
}
