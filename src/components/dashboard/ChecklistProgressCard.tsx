"use client";

import { ClipboardCheck } from "lucide-react";
import type { ChecklistData } from "@/types/database";

interface ChecklistProgressCardProps {
  checklist: ChecklistData;
  memberCount: number;
}

const CATEGORY_COLORS: Record<string, string> = {
  setup: "bg-neon-blue/10 text-neon-blue border-neon-blue/30",
  docs: "bg-green-500/10 text-green-500 border-green-500/30",
  code: "bg-neon-orange/10 text-neon-orange border-neon-orange/30",
  review: "bg-violet-500/10 text-violet-500 border-violet-500/30",
};

export default function ChecklistProgressCard({
  checklist,
  memberCount,
}: ChecklistProgressCardProps) {
  const { steps, completions } = checklist;
  const sorted = [...steps].sort((a, b) => a.order - b.order);

  const totalPossible = steps.length * memberCount;
  const totalCompleted = completions.length;
  const overallPercent = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-mono text-lg font-semibold text-foreground">
          <ClipboardCheck className="h-5 w-5 text-neon-blue" />
          Checklist Progress
        </h3>
        <span className="rounded-full bg-neon-blue/10 px-2.5 py-0.5 font-mono text-xs font-bold text-neon-blue">
          {overallPercent}%
        </span>
      </div>

      <div className="space-y-3">
        {sorted.map((step) => {
          const completed = completions.filter((c) => c.step_id === step.id).length;
          const percent = memberCount > 0 ? Math.round((completed / memberCount) * 100) : 0;
          const catCls = CATEGORY_COLORS[step.category] ?? CATEGORY_COLORS.setup;

          return (
            <div key={step.id}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-foreground">{step.title}</span>
                  <span
                    className={`rounded-full border px-1.5 py-0.5 font-mono text-[9px] uppercase ${catCls}`}
                  >
                    {step.category}
                  </span>
                </div>
                <span className="font-mono text-xs text-muted">
                  {completed}/{memberCount}
                </span>
              </div>
              <div className="mt-1.5 h-1 rounded-full bg-neon-blue/10">
                <div
                  className="h-1 rounded-full bg-neon-blue transition-all duration-500"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
