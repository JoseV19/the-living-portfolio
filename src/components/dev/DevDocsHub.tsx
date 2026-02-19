"use client";

import { useState } from "react";
import {
  FileText,
  Terminal,
  Calendar,
  Printer,
  Star,
  Copy,
  Check,
  Rocket,
  ChevronRight,
} from "lucide-react";
import type {
  TeamMember,
  MemberHealthScore,
  MemberMilestone,
  ChecklistStep,
  SetupGuideData,
  WeeklySummaryData,
} from "@/types/database";
import { useTranslation } from "@/lib/language/useTranslation";

// ── Types ────────────────────────────────────────────────

type TabId = "progress" | "setup" | "weekly";

interface DevDocsHubProps {
  member: TeamMember;
  healthScore: MemberHealthScore;
  completedSteps: ChecklistStep[];
  pendingSteps: ChecklistStep[];
  milestones: MemberMilestone[];
  setupGuides: SetupGuideData[];
  weeklySummary: WeeklySummaryData;
}

// ── Helpers ──────────────────────────────────────────────

function scoreColor(score: number) {
  if (score >= 80) return "text-green-400";
  if (score >= 50) return "text-neon-orange";
  return "text-red-400";
}

const LANG_COLORS: Record<string, string> = {
  TypeScript: "bg-blue-400",
  Go: "bg-cyan-400",
};

const MILESTONE_COLORS: Record<string, string> = {
  joined: "bg-neon-blue border-neon-blue",
  first_action: "bg-neon-orange border-neon-orange",
  completed_step: "bg-green-500 border-green-500",
  first_commit: "bg-neon-orange border-neon-orange",
  onboarding_completed: "bg-neon-blue border-neon-blue",
};

// ── Main Component ───────────────────────────────────────

export default function DevDocsHub({
  member,
  healthScore,
  completedSteps,
  pendingSteps,
  milestones,
  setupGuides,
  weeklySummary,
}: DevDocsHubProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>("progress");

  function handlePrint() {
    window.print();
  }

  const tabs = [
    { id: "progress" as const, label: t("devDocs.myReport"), icon: FileText },
    { id: "setup" as const, label: t("devDocs.setupGuides"), icon: Terminal },
    { id: "weekly" as const, label: t("devDocs.weeklySummary"), icon: Calendar },
  ];

  return (
    <div className="space-y-6">
      {/* Tab bar + Print */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-sm transition-all ${
                activeTab === tab.id
                  ? "bg-neon-blue/10 text-neon-blue"
                  : "text-muted hover:bg-card hover:text-foreground"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs text-muted transition-all hover:border-neon-blue/30 hover:text-foreground"
        >
          <Printer className="h-3.5 w-3.5" />
          {t("common.printExport")}
        </button>
      </div>

      {/* Content */}
      <div className="print-report">
        {activeTab === "progress" && (
          <ProgressReport
            member={member}
            healthScore={healthScore}
            completedSteps={completedSteps}
            pendingSteps={pendingSteps}
            milestones={milestones}
          />
        )}
        {activeTab === "setup" && <SetupGuides guides={setupGuides} />}
        {activeTab === "weekly" && <WeeklySummary data={weeklySummary} />}
      </div>
    </div>
  );
}

// ── Progress Report ──────────────────────────────────────

function ProgressReport({
  member,
  healthScore,
  completedSteps,
  pendingSteps,
  milestones,
}: {
  member: TeamMember;
  healthScore: MemberHealthScore;
  completedSteps: ChecklistStep[];
  pendingSteps: ChecklistStep[];
  milestones: MemberMilestone[];
}) {
  const { t } = useTranslation();
  const daysSinceJoined = Math.floor((Date.now() - new Date(member.joined_at).getTime()) / 86400000);
  const totalSteps = completedSteps.length + pendingSteps.length;
  const percent = totalSteps > 0 ? Math.round((completedSteps.length / totalSteps) * 100) : 0;
  const genDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-mono text-xl font-bold text-foreground">
              {t("devDocs.myOnboardingReport")}
            </h2>
            <p className="mt-1 font-mono text-xs text-muted">
              {member.name} · @{member.github_username}
            </p>
          </div>
          <p className="font-mono text-xs text-muted">{t("common.generated")} {genDate}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("devDocs.progressLabel")}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-neon-blue text-glow-blue">{percent}%</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("devDocs.daysInOnboarding")}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-foreground">{daysSinceJoined}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("devDocs.healthScore")}</p>
          <p className={`mt-1 font-mono text-2xl font-bold ${scoreColor(healthScore.health_score)}`}>
            {healthScore.health_score}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("devDocs.totalActions")}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-neon-orange">{member.total_actions}</p>
        </div>
      </div>

      {/* Progress overview */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="mb-3 font-mono text-sm font-semibold text-foreground">{t("devDocs.checklistProgress")}</h3>
        <div className="mb-4 h-2 rounded-full bg-neon-blue/10">
          <div className="h-2 rounded-full bg-neon-blue" style={{ width: `${percent}%` }} />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-2 font-mono text-xs font-semibold text-green-400">{t("devDocs.completedCount")} ({completedSteps.length})</p>
            <div className="space-y-1.5">
              {completedSteps.map((s) => (
                <div key={s.id} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                  <span className="font-mono text-xs text-foreground">{s.title}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 font-mono text-xs font-semibold text-neon-orange">{t("devDocs.remainingCount")} ({pendingSteps.length})</p>
            <div className="space-y-1.5">
              {pendingSteps.map((s) => (
                <div key={s.id} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-neon-orange" />
                  <span className="font-mono text-xs text-foreground">{s.title}</span>
                  {s.required && (
                    <span className="rounded-full border border-neon-orange/30 bg-neon-orange/10 px-1.5 font-mono text-[9px] text-neon-orange">{t("devDocs.req")}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      {milestones.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="mb-4 font-mono text-sm font-semibold text-foreground">{t("devDocs.myJourney")}</h3>
          <div className="relative ml-2 border-l-2 border-neon-blue/20 pl-4">
            {[...milestones]
              .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
              .map((ms) => {
                const dotCls = MILESTONE_COLORS[ms.type] ?? "bg-muted border-muted";
                const date = new Date(ms.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                return (
                  <div key={ms.id} className="relative mb-4 last:mb-0">
                    <div className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 ${dotCls}`} />
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-xs text-foreground">{ms.description}</p>
                      <span className="shrink-0 font-mono text-[10px] text-muted">{date}</span>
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

// ── Setup Guides ─────────────────────────────────────────

function SetupGuides({ guides }: { guides: SetupGuideData[] }) {
  const { t } = useTranslation();
  const [expandedRepo, setExpandedRepo] = useState<string | null>(guides[0]?.repo_name ?? null);

  return (
    <div className="space-y-4">
      {guides.map((guide) => {
        const isExpanded = expandedRepo === guide.repo_name;
        const langDot = LANG_COLORS[guide.language] ?? "bg-muted";

        return (
          <div key={guide.repo_name} className="rounded-xl border border-border bg-card overflow-hidden">
            {/* Repo header */}
            <button
              onClick={() => setExpandedRepo(isExpanded ? null : guide.repo_name)}
              className="flex w-full items-center justify-between p-5 text-left"
            >
              <div className="flex items-center gap-3">
                <span className={`h-3 w-3 rounded-full ${langDot}`} />
                <div>
                  <span className="font-mono text-sm font-semibold text-foreground">{guide.repo_name}</span>
                  <p className="font-mono text-xs text-muted">{guide.description}</p>
                </div>
              </div>
              <ChevronRight className={`h-4 w-4 text-muted transition-transform ${isExpanded ? "rotate-90" : ""}`} />
            </button>

            {isExpanded && (
              <div className="border-t border-border p-5 space-y-6">
                {/* Prerequisites */}
                <div>
                  <h4 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-muted">{t("devDocs.prerequisites")}</h4>
                  <ul className="space-y-1.5">
                    {guide.prerequisites.map((p, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-neon-blue" />
                        <span className="font-mono text-xs text-foreground">{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Setup steps */}
                <div>
                  <h4 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-muted">{t("devDocs.setupSteps")}</h4>
                  <div className="space-y-3">
                    {guide.steps.map((step) => (
                      <div key={step.order} className="rounded-lg border border-border/50 bg-background p-3">
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded bg-neon-blue/10 font-mono text-[10px] font-bold text-neon-blue">
                            {step.order}
                          </span>
                          <span className="font-mono text-xs font-medium text-foreground">{step.title}</span>
                        </div>
                        <p className="mt-1 ml-7 font-mono text-[11px] text-muted">{step.description}</p>
                        {step.command && <CommandBlock command={step.command} />}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Env variables */}
                <div>
                  <h4 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-muted">{t("devDocs.envVariables")}</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-muted">{t("devDocs.variable")}</th>
                          <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-muted">{t("devDocs.description")}</th>
                          <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-muted">{t("devDocs.example")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {guide.env_variables.map((v) => (
                          <tr key={v.name} className="border-b border-border/50">
                            <td className="py-2 font-mono text-xs font-bold text-neon-blue">{v.name}</td>
                            <td className="py-2 font-mono text-[11px] text-foreground">{v.description}</td>
                            <td className="py-2 font-mono text-[11px] text-muted">{v.example}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Useful commands */}
                <div>
                  <h4 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-muted">{t("devDocs.usefulCommands")}</h4>
                  <div className="space-y-2">
                    {guide.useful_commands.map((cmd) => (
                      <div key={cmd.command} className="flex items-center justify-between rounded-lg border border-border/50 bg-background px-3 py-2">
                        <div className="flex items-center gap-2">
                          <Terminal className="h-3 w-3 text-neon-blue" />
                          <code className="font-mono text-xs text-neon-blue">{cmd.command}</code>
                        </div>
                        <span className="font-mono text-[10px] text-muted">{cmd.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Command Block (copyable) ─────────────────────────────

function CommandBlock({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mt-2 ml-7 flex items-center justify-between rounded-lg bg-black/30 px-3 py-2">
      <code className="font-mono text-xs text-neon-blue">{command}</code>
      <button onClick={handleCopy} className="shrink-0 ml-2 text-muted hover:text-foreground">
        {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}

// ── Weekly Summary ───────────────────────────────────────

function WeeklySummary({ data }: { data: WeeklySummaryData }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-mono text-xl font-bold text-foreground">{t("devDocs.weeklyTitle")}</h2>
            <p className="mt-1 font-mono text-xs text-muted">{data.week_label}</p>
          </div>
          <div className="flex items-center gap-2">
            <Rocket className="h-4 w-4 text-neon-orange" />
            <span className="font-mono text-sm font-bold text-neon-orange">{data.streak_days}{t("devDocs.dayStreak")}</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("devDocs.stepsCompleted")}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-neon-blue">{data.steps_completed_this_week}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("devDocs.totalActions")}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-neon-orange">{data.total_actions_this_week}</p>
        </div>
      </div>

      {/* Repos worked on */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="mb-3 font-mono text-sm font-semibold text-foreground">{t("devDocs.reposWorkedOn")}</h3>
        <div className="flex flex-wrap gap-2">
          {data.repos_worked_on.map((repo) => (
            <span key={repo} className="rounded-full border border-neon-blue/30 bg-neon-blue/10 px-3 py-1 font-mono text-xs text-neon-blue">
              {repo}
            </span>
          ))}
        </div>
      </div>

      {/* Milestones */}
      {data.milestones_achieved.length > 0 && (
        <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-6">
          <h3 className="mb-3 font-mono text-sm font-semibold text-green-400">
            <Star className="mr-1 inline-block h-4 w-4" />
            {t("devDocs.milestonesAchieved")}
          </h3>
          <ul className="space-y-2">
            {data.milestones_achieved.map((m, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                <span className="font-mono text-xs text-foreground">{m}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Next steps */}
      <div className="rounded-xl border border-neon-blue/20 bg-neon-blue/5 p-6">
        <h3 className="mb-3 font-mono text-sm font-semibold text-neon-blue">{t("devDocs.upNext")}</h3>
        <ul className="space-y-2">
          {data.next_steps.map((s, i) => (
            <li key={i} className="flex items-center gap-2">
              <ChevronRight className="h-3 w-3 text-neon-blue" />
              <span className="font-mono text-xs text-foreground">{s}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
