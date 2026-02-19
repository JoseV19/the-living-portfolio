"use client";

import { useState } from "react";
import { Check, Circle } from "lucide-react";
import { useTranslation } from "@/lib/language/useTranslation";
import type { ChecklistStep, MemberStepCompletion } from "@/types/database";

interface DevChecklistProps {
  steps: ChecklistStep[];
  initialCompletions: MemberStepCompletion[];
  memberName: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  setup: "bg-neon-blue/10 text-neon-blue border-neon-blue/30",
  docs: "bg-green-500/10 text-green-400 border-green-500/30",
  code: "bg-neon-orange/10 text-neon-orange border-neon-orange/30",
  review: "bg-violet-500/10 text-violet-400 border-violet-500/30",
};

export default function DevChecklist({
  steps,
  initialCompletions,
  memberName,
}: DevChecklistProps) {
  const { t } = useTranslation();
  const [completions, setCompletions] = useState<MemberStepCompletion[]>(initialCompletions);

  const completedIds = new Set(completions.map((c) => c.step_id));
  const completedCount = completedIds.size;
  const totalCount = steps.length;
  const requiredCount = steps.filter((s) => s.required).length;
  const requiredCompleted = steps.filter((s) => s.required && completedIds.has(s.id)).length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  function toggleStep(stepId: string) {
    setCompletions((prev) => {
      const exists = prev.find((c) => c.step_id === stepId);
      if (exists) {
        return prev.filter((c) => c.step_id !== stepId);
      }
      return [
        ...prev,
        {
          step_id: stepId,
          member_name: memberName,
          completed_at: new Date().toISOString(),
        },
      ];
    });
  }

  function getCompletionDate(stepId: string): string | null {
    const c = completions.find((comp) => comp.step_id === stepId);
    if (!c) return null;
    return new Date(c.completed_at).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }

  const sorted = [...steps].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-sm font-medium text-foreground">
              {completedCount} {t("devChecklist.of")} {totalCount} {t("devChecklist.stepsCompleted")}
            </p>
            <p className="mt-0.5 font-mono text-xs text-muted">
              {requiredCompleted}/{requiredCount} {t("devChecklist.requiredStepsDone")}
            </p>
          </div>
          <span className="font-mono text-2xl font-bold text-neon-blue text-glow-blue">
            {percent}%
          </span>
        </div>
        <div className="mt-3 h-2 rounded-full bg-neon-blue/10">
          <div
            className="h-2 rounded-full bg-neon-blue transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {sorted.map((step) => {
          const isCompleted = completedIds.has(step.id);
          const completionDate = getCompletionDate(step.id);
          const catCls = CATEGORY_COLORS[step.category] ?? CATEGORY_COLORS.setup;

          return (
            <button
              key={step.id}
              onClick={() => toggleStep(step.id)}
              className={`w-full rounded-xl border p-4 text-left transition-all ${
                isCompleted
                  ? "border-green-500/20 bg-green-500/5"
                  : "border-border bg-card hover:border-neon-blue/30"
              }`}
            >
              <div className="flex items-start gap-3">
                {/* Checkbox */}
                <div className="mt-0.5 shrink-0">
                  {isCompleted ? (
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-green-500/20">
                      <Check className="h-4 w-4 text-green-400" />
                    </div>
                  ) : (
                    <div className="flex h-6 w-6 items-center justify-center rounded-md border border-border">
                      <Circle className="h-3 w-3 text-muted" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-neon-blue/10 font-mono text-[10px] font-bold text-neon-blue">
                      {step.order}
                    </span>
                    <span
                      className={`font-mono text-sm font-medium ${
                        isCompleted ? "text-muted line-through" : "text-foreground"
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-muted">{step.description}</p>
                  <div className="mt-2 flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] capitalize ${catCls}`}
                    >
                      {step.category}
                    </span>
                    {step.required ? (
                      <span className="inline-flex rounded-full border border-neon-orange/30 bg-neon-orange/10 px-2 py-0.5 font-mono text-[10px] text-neon-orange">
                        {t("common.required")}
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full border border-border bg-border/30 px-2 py-0.5 font-mono text-[10px] text-muted">
                        {t("common.optional")}
                      </span>
                    )}
                    {completionDate && (
                      <span className="font-mono text-[10px] text-green-400">
                        {t("devChecklist.completed")} {completionDate}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
