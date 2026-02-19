"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Zap } from "lucide-react";
import { useChartColors } from "@/hooks/useChartColors";
import type { TeamMember } from "@/types/database";

interface OnboardingCompletionChartProps {
  members: TeamMember[];
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; payload: { fill: string } }>;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-neon-blue/30 bg-card px-4 py-3 shadow-glow-blue">
      <p className="font-mono text-sm text-neon-blue">
        {payload[0].name}:{" "}
        <span className="font-bold">{payload[0].value}</span>
      </p>
    </div>
  );
}

export default function OnboardingCompletionChart({ members }: OnboardingCompletionChartProps) {
  const colors = useChartColors();

  const completed = members.filter((m) => m.onboarding_status === "completed").length;
  const inProgress = members.filter((m) => m.onboarding_status === "in_progress").length;
  const notStarted = members.filter((m) => m.onboarding_status === "not_started").length;
  const total = members.length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const chartData = [
    { name: "Completed", value: completed },
    { name: "In Progress", value: inProgress },
    { name: "Not Started", value: notStarted },
  ].filter((d) => d.value > 0);

  const COLORS = [colors.neonBlue, colors.neonOrange, colors.muted];

  // Avg time to first action
  const membersWithAction = members.filter((m) => m.first_action_at);
  const avgTimeMs =
    membersWithAction.length > 0
      ? membersWithAction.reduce((sum, m) => {
          return sum + (new Date(m.first_action_at!).getTime() - new Date(m.joined_at).getTime());
        }, 0) / membersWithAction.length
      : 0;
  const avgTimeHours = avgTimeMs / 3600000;
  const avgTimeLabel =
    avgTimeHours < 24
      ? `${Math.round(avgTimeHours)}h`
      : `${(avgTimeHours / 24).toFixed(1)}d`;

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-4 font-mono text-lg font-semibold text-foreground">
        Onboarding Progress
      </h3>

      {total === 0 ? (
        <div className="flex h-48 items-center justify-center text-muted">
          No team members yet.
        </div>
      ) : (
        <>
          {/* Donut Chart */}
          <div className="relative h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Center label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-3xl font-bold text-neon-blue text-glow-blue">
                {completionRate}%
              </span>
              <span className="font-mono text-xs text-muted">completed</span>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-2 flex items-center justify-center gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-neon-blue" />
              Completed ({completed})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-neon-orange" />
              In Progress ({inProgress})
            </span>
            {notStarted > 0 && (
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-muted" />
                Not Started ({notStarted})
              </span>
            )}
          </div>

          {/* Avg Time to First Action */}
          {membersWithAction.length > 0 && (
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-border bg-background/50 px-4 py-3">
              <Zap className="h-4 w-4 text-neon-orange" />
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-muted">
                  Avg. Time to First Action
                </p>
                <p className="font-mono text-lg font-bold text-neon-orange text-glow-orange">
                  {avgTimeLabel}
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
