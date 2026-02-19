"use client";

import { useState, useRef } from "react";
import { FileText, Users, ClipboardCheck, Printer, ChevronDown } from "lucide-react";
import { useTranslation } from "@/lib/language/useTranslation";
import type {
  TeamStatusReportData,
  MemberReportData,
  ChecklistStep,
  MemberStepCompletion,
  TeamMember,
} from "@/types/database";

// ── Tab types ────────────────────────────────────────────

type TabId = "team" | "member" | "checklist";

interface DocsHubProps {
  teamReport: TeamStatusReportData;
  memberNames: string[];
  memberReports: Record<string, MemberReportData>;
  checklistExport: {
    steps: ChecklistStep[];
    completions: MemberStepCompletion[];
    members: TeamMember[];
  };
}

// ── Helpers ──────────────────────────────────────────────

function scoreColor(score: number) {
  if (score >= 80) return "text-green-400";
  if (score >= 50) return "text-neon-orange";
  return "text-red-400";
}

function scoreBg(score: number) {
  if (score >= 80) return "bg-green-500/10 border-green-500/30";
  if (score >= 50) return "bg-neon-orange/10 border-neon-orange/30";
  return "bg-red-500/10 border-red-500/30";
}

const STATUS_BADGE: Record<string, string> = {
  completed: "bg-neon-blue/10 text-neon-blue border-neon-blue/30",
  in_progress: "bg-neon-orange/10 text-neon-orange border-neon-orange/30",
  not_started: "bg-border/50 text-muted border-border",
};

const CATEGORY_COLORS: Record<string, string> = {
  setup: "bg-neon-blue/10 text-neon-blue border-neon-blue/30",
  docs: "bg-green-500/10 text-green-400 border-green-500/30",
  code: "bg-neon-orange/10 text-neon-orange border-neon-orange/30",
  review: "bg-violet-500/10 text-violet-400 border-violet-500/30",
};

// ── Main Component ───────────────────────────────────────

export default function DocsHub({
  teamReport,
  memberNames,
  memberReports,
  checklistExport,
}: DocsHubProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>("team");
  const [selectedMember, setSelectedMember] = useState(memberNames[0]);
  const printRef = useRef<HTMLDivElement>(null);

  function handlePrint() {
    window.print();
  }

  const tabs = [
    { id: "team" as const, label: t("adminDocs.teamReport"), icon: Users },
    { id: "member" as const, label: t("adminDocs.memberReport"), icon: FileText },
    { id: "checklist" as const, label: t("adminDocs.checklistExport"), icon: ClipboardCheck },
  ];

  const memberReport = memberReports[selectedMember];

  return (
    <div className="space-y-6">
      {/* Tab bar + Print button */}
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
        <div className="flex items-center gap-3">
          {activeTab === "member" && (
            <div className="relative">
              <select
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                className="appearance-none rounded-lg border border-border bg-card py-2 pl-3 pr-8 font-mono text-xs text-foreground focus:border-neon-blue/50 focus:outline-none"
              >
                {memberNames.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            </div>
          )}
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs text-muted transition-all hover:border-neon-blue/30 hover:text-foreground"
          >
            <Printer className="h-3.5 w-3.5" />
            {t("common.printExport")}
          </button>
        </div>
      </div>

      {/* Report content */}
      <div ref={printRef} className="print-report">
        {activeTab === "team" && <TeamReport data={teamReport} />}
        {activeTab === "member" && memberReport && <MemberReport data={memberReport} />}
        {activeTab === "checklist" && <ChecklistExport data={checklistExport} />}
      </div>
    </div>
  );
}

// ── Team Status Report ───────────────────────────────────

function TeamReport({ data }: { data: TeamStatusReportData }) {
  const { t } = useTranslation();
  const genDate = new Date(data.generated_at).toLocaleDateString("en-US", {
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
              {t("adminDocs.teamStatusReport")}
            </h2>
            <p className="mt-1 font-mono text-xs text-muted">{data.org_name}</p>
          </div>
          <p className="font-mono text-xs text-muted">{t("common.generated")} {genDate}</p>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: t("adminDocs.totalMembers"), value: data.total_members, color: "text-foreground" },
          { label: t("adminDocs.completed"), value: data.completed_count, color: "text-green-400" },
          { label: t("adminDocs.avgHealthScore"), value: `${data.avg_health_score}/100`, color: scoreColor(data.avg_health_score) },
          { label: t("adminDocs.checklistCompletion"), value: `${data.checklist_completion_percent}%`, color: "text-neon-blue" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-muted">{stat.label}</p>
            <p className={`mt-1 font-mono text-2xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Status breakdown */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="mb-3 font-mono text-sm font-semibold text-foreground">{t("adminDocs.onboardingStatus")}</h3>
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-green-400" />
            <span className="font-mono text-xs text-muted">{t("adminDocs.completed")}: <span className="font-bold text-foreground">{data.completed_count}</span></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-neon-orange" />
            <span className="font-mono text-xs text-muted">{t("adminDocs.inProgress")}: <span className="font-bold text-foreground">{data.in_progress_count}</span></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-border" />
            <span className="font-mono text-xs text-muted">{t("adminDocs.notStarted")}: <span className="font-bold text-foreground">{data.not_started_count}</span></span>
          </div>
        </div>
        {/* Progress bar */}
        <div className="mt-3 flex h-3 overflow-hidden rounded-full">
          <div className="bg-green-400" style={{ width: `${(data.completed_count / data.total_members) * 100}%` }} />
          <div className="bg-neon-orange" style={{ width: `${(data.in_progress_count / data.total_members) * 100}%` }} />
          <div className="bg-border" style={{ width: `${(data.not_started_count / data.total_members) * 100}%` }} />
        </div>
      </div>

      {/* Member table */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="mb-4 font-mono text-sm font-semibold text-foreground">{t("adminDocs.membersOverview")}</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-muted">{t("adminDocs.member")}</th>
                <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-muted">{t("adminDocs.status")}</th>
                <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-muted">{t("adminDocs.health")}</th>
                <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-muted">{t("adminDocs.actions")}</th>
                <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-muted">{t("common.lastActive")}</th>
              </tr>
            </thead>
            <tbody>
              {data.members.map((m) => {
                const hs = data.healthScores.find((h) => h.member_name === m.name);
                const score = hs?.health_score ?? 0;
                const badge = STATUS_BADGE[m.onboarding_status] ?? STATUS_BADGE.not_started;
                const lastActive = Math.floor((Date.now() - new Date(m.last_active_at).getTime()) / 86400000);
                return (
                  <tr key={m.name} className="border-b border-border/50">
                    <td className="py-3 font-mono text-sm text-foreground">{m.name}</td>
                    <td className="py-3">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] capitalize ${badge}`}>
                        {m.onboarding_status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${scoreBg(score)} ${scoreColor(score)}`}>
                        {score}
                      </span>
                    </td>
                    <td className="py-3 font-mono text-sm text-foreground">{m.total_actions}</td>
                    <td className="py-3 font-mono text-xs text-muted">{lastActive === 0 ? t("common.today") : `${lastActive}d ago`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Highlights & Risks */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-6">
          <h3 className="mb-3 font-mono text-sm font-semibold text-green-400">{t("adminDocs.highlights")}</h3>
          <ul className="space-y-2">
            {data.highlights.map((h, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-400" />
                <span className="font-mono text-xs text-foreground">{h}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
          <h3 className="mb-3 font-mono text-sm font-semibold text-red-400">{t("adminDocs.risksAttention")}</h3>
          <ul className="space-y-2">
            {data.risks.map((r, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                <span className="font-mono text-xs text-foreground">{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// ── Member Onboarding Report ─────────────────────────────

function MemberReport({ data }: { data: MemberReportData }) {
  const { t } = useTranslation();
  const genDate = new Date(data.generated_at).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const daysSinceJoined = Math.floor((Date.now() - new Date(data.member.joined_at).getTime()) / 86400000);
  const badge = STATUS_BADGE[data.member.onboarding_status] ?? STATUS_BADGE.not_started;
  const totalSteps = data.completedSteps.length + data.pendingSteps.length;
  const percent = totalSteps > 0 ? Math.round((data.completedSteps.length / totalSteps) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-mono text-xl font-bold text-foreground">
              {t("adminDocs.onboardingReport")}: {data.member.name}
            </h2>
            <p className="mt-1 font-mono text-xs text-muted">@{data.member.github_username}</p>
          </div>
          <div className="text-right">
            <span className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] capitalize ${badge}`}>
              {data.member.onboarding_status.replace("_", " ")}
            </span>
            <p className="mt-1 font-mono text-xs text-muted">{t("common.generated")} {genDate}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("adminDocs.health")}</p>
          <p className={`mt-1 font-mono text-2xl font-bold ${scoreColor(data.healthScore.health_score)}`}>
            {data.healthScore.health_score}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("devDocs.daysInOnboarding")}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-foreground">{daysSinceJoined}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("adminDocs.actions")}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-neon-blue">{data.member.total_actions}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("nav.checklist")}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-neon-blue">{percent}%</p>
        </div>
      </div>

      {/* Score breakdown */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="mb-4 font-mono text-sm font-semibold text-foreground">{t("adminDocs.healthScoreBreakdown")}</h3>
        <div className="space-y-3">
          {[
            { label: t("adminDocs.activity"), value: data.healthScore.activity_score, weight: "30%" },
            { label: t("adminDocs.stepsCompletedLabel"), value: data.healthScore.steps_score, weight: "30%" },
            { label: t("adminDocs.recency"), value: data.healthScore.recency_score, weight: "20%" },
            { label: t("adminDocs.progressLabel"), value: data.healthScore.progress_score, weight: "20%" },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted">{item.label} ({item.weight})</span>
                <span className={`font-mono text-xs font-bold ${scoreColor(item.value)}`}>{item.value}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-border/30">
                <div
                  className={`h-1.5 rounded-full ${item.value >= 80 ? "bg-green-400" : item.value >= 50 ? "bg-neon-orange" : "bg-red-400"}`}
                  style={{ width: `${item.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Completed + Pending steps */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="mb-3 font-mono text-sm font-semibold text-green-400">
            {t("adminDocs.completedSteps")} ({data.completedSteps.length})
          </h3>
          <div className="space-y-2">
            {data.completedSteps.map((s) => (
              <div key={s.id} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                <span className="font-mono text-xs text-foreground">{s.title}</span>
              </div>
            ))}
            {data.completedSteps.length === 0 && (
              <p className="font-mono text-xs text-muted">{t("adminDocs.noStepsCompleted")}</p>
            )}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="mb-3 font-mono text-sm font-semibold text-neon-orange">
            {t("adminDocs.pendingSteps")} ({data.pendingSteps.length})
          </h3>
          <div className="space-y-2">
            {data.pendingSteps.map((s) => (
              <div key={s.id} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-neon-orange" />
                <span className="font-mono text-xs text-foreground">{s.title}</span>
                {s.required && (
                  <span className="rounded-full border border-neon-orange/30 bg-neon-orange/10 px-1.5 py-0 font-mono text-[9px] text-neon-orange">req</span>
                )}
              </div>
            ))}
            {data.pendingSteps.length === 0 && (
              <p className="font-mono text-xs text-muted">{t("adminDocs.allStepsCompleted")}</p>
            )}
          </div>
        </div>
      </div>

      {/* Timeline */}
      {data.milestones.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="mb-4 font-mono text-sm font-semibold text-foreground">{t("adminDocs.timeline")}</h3>
          <div className="relative ml-2 border-l-2 border-neon-blue/20 pl-4">
            {data.milestones
              .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
              .map((ms) => {
                const date = new Date(ms.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" });
                return (
                  <div key={ms.id} className="relative mb-3 last:mb-0">
                    <div className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 bg-neon-blue border-neon-blue" />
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

      {/* Strengths & Recommendations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-6">
          <h3 className="mb-3 font-mono text-sm font-semibold text-green-400">{t("adminDocs.strengths")}</h3>
          <ul className="space-y-2">
            {data.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-400" />
                <span className="font-mono text-xs text-foreground">{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-neon-blue/20 bg-neon-blue/5 p-6">
          <h3 className="mb-3 font-mono text-sm font-semibold text-neon-blue">{t("adminDocs.recommendations")}</h3>
          <ul className="space-y-2">
            {data.recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neon-blue" />
                <span className="font-mono text-xs text-foreground">{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// ── Checklist Export ──────────────────────────────────────

function ChecklistExport({
  data,
}: {
  data: {
    steps: ChecklistStep[];
    completions: MemberStepCompletion[];
    members: TeamMember[];
  };
}) {
  const { t } = useTranslation();
  const sorted = [...data.steps].sort((a, b) => a.order - b.order);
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
        <h2 className="font-mono text-xl font-bold text-foreground">
          {t("adminDocs.onboardingChecklist")}
        </h2>
        <p className="mt-1 font-mono text-xs text-muted">
          {sorted.length} {t("adminDocs.steps")} · {sorted.filter((s) => s.required).length} {t("adminDocs.required")} · {t("common.generated")} {genDate}
        </p>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {sorted.map((step) => {
          const catCls = CATEGORY_COLORS[step.category] ?? CATEGORY_COLORS.setup;
          const completionCount = data.completions.filter((c) => c.step_id === step.id).length;
          const percent = data.members.length > 0
            ? Math.round((completionCount / data.members.length) * 100)
            : 0;

          return (
            <div key={step.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neon-blue/10 font-mono text-sm font-bold text-neon-blue">
                  {step.order}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-semibold text-foreground">{step.title}</span>
                    <span className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] capitalize ${catCls}`}>
                      {step.category}
                    </span>
                    {step.required && (
                      <span className="inline-flex rounded-full border border-neon-orange/30 bg-neon-orange/10 px-2 py-0.5 font-mono text-[10px] text-neon-orange">
                        {t("common.required")}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-mono text-xs text-muted">{step.description}</p>
                  {/* Completion progress */}
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-1.5 flex-1 rounded-full bg-border/30">
                      <div
                        className="h-1.5 rounded-full bg-neon-blue transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-muted">
                      {completionCount}/{data.members.length} ({percent}%)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Per-member summary table */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="mb-4 font-mono text-sm font-semibold text-foreground">{t("adminDocs.completionByMember")}</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-muted">{t("adminDocs.member")}</th>
                <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-muted">{t("adminDocs.completed")}</th>
                <th className="pb-2 text-left font-mono text-[10px] uppercase tracking-wider text-muted">{t("adminDocs.progressLabel")}</th>
              </tr>
            </thead>
            <tbody>
              {data.members.map((m) => {
                const memberCompletions = data.completions.filter((c) => c.member_name === m.name).length;
                const pct = sorted.length > 0 ? Math.round((memberCompletions / sorted.length) * 100) : 0;
                return (
                  <tr key={m.name} className="border-b border-border/50">
                    <td className="py-3 font-mono text-sm text-foreground">{m.name}</td>
                    <td className="py-3 font-mono text-sm text-foreground">{memberCompletions}/{sorted.length}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-24 rounded-full bg-border/30">
                          <div className="h-1.5 rounded-full bg-neon-blue" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="font-mono text-xs text-muted">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
