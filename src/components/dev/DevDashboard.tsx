"use client";

import Link from "next/link";
import { useTranslation } from "@/lib/language/useTranslation";
import {
  TrendingUp,
  Calendar,
  Heart,
  Zap,
  Clock,
  ClipboardCheck,
  GitBranch,
  Users,
  CalendarCheck,
  Trophy,
  StickyNote,
  HelpCircle,
  GitPullRequest,
} from "lucide-react";
import type { TeamMember, MemberHealthScore, MemberStepCompletion, ChecklistData } from "@/types/database";

interface DevDashboardProps {
  member: TeamMember;
  healthScore: MemberHealthScore;
  checklist: ChecklistData;
  myCompletions: MemberStepCompletion[];
}

export default function DevDashboard({
  member,
  healthScore,
  checklist,
  myCompletions,
}: DevDashboardProps) {
  const { t } = useTranslation();

  function getMotivationalMessage(percent: number) {
    if (percent === 0) return { text: t("devDashboard.msgWelcome"), color: "text-muted" };
    if (percent < 40) return { text: t("devDashboard.msgStart"), color: "text-neon-orange" };
    if (percent < 70) return { text: t("devDashboard.msgProgress"), color: "text-neon-blue" };
    if (percent < 100) return { text: t("devDashboard.msgAlmost"), color: "text-neon-blue text-glow-blue" };
    return { text: t("devDashboard.msgComplete"), color: "text-green-400" };
  }
  const totalSteps = checklist.steps.length;
  const completedSteps = myCompletions.length;
  const progressPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const daysSinceJoined = Math.floor((Date.now() - new Date(member.joined_at).getTime()) / 86400000);

  let timeToFirstAction = "N/A";
  if (member.first_action_at) {
    const diffH = Math.floor(
      (new Date(member.first_action_at).getTime() - new Date(member.joined_at).getTime()) / 3600000
    );
    timeToFirstAction = diffH < 24 ? `${diffH}h` : `${(diffH / 24).toFixed(1)}d`;
  }

  const scoreColor =
    healthScore.health_score >= 80
      ? "text-green-400"
      : healthScore.health_score >= 50
        ? "text-neon-orange"
        : "text-red-400";

  const message = getMotivationalMessage(progressPercent);

  const stats = [
    { label: t("devDashboard.progress"), value: `${progressPercent}%`, icon: TrendingUp, color: "text-neon-blue text-glow-blue" },
    { label: t("devDashboard.daysJoined"), value: `${daysSinceJoined}`, icon: Calendar, color: "text-foreground" },
    { label: t("devDashboard.healthScore"), value: `${healthScore.health_score}`, icon: Heart, color: scoreColor },
    { label: t("devDashboard.totalActions"), value: `${member.total_actions}`, icon: Zap, color: "text-neon-orange" },
    { label: t("devDashboard.firstAction"), value: timeToFirstAction, icon: Clock, color: "text-foreground" },
    { label: t("nav.checklist"), value: `${completedSteps}/${totalSteps}`, icon: ClipboardCheck, color: "text-neon-blue" },
  ];

  const quickLinks = [
    { href: "/dashboard/dev/checklist", label: t("devDashboard.myChecklist"), description: t("devDashboard.myChecklistDesc"), icon: ClipboardCheck },
    { href: "/dashboard/dev/checkin", label: t("devDashboard.dailyCheckin"), description: t("devDashboard.dailyCheckinDesc"), icon: CalendarCheck },
    { href: "/dashboard/dev/repos", label: t("devDashboard.myRepos"), description: t("devDashboard.myReposDesc"), icon: GitBranch },
    { href: "/dashboard/dev/achievements", label: t("devDashboard.achievements"), description: t("devDashboard.achievementsDesc"), icon: Trophy },
    { href: "/dashboard/dev/prs", label: t("devDashboard.pullRequests"), description: t("devDashboard.pullRequestsDesc"), icon: GitPullRequest },
    { href: "/dashboard/dev/team", label: t("devDashboard.teamDirectory"), description: t("devDashboard.teamDirectoryDesc"), icon: Users },
    { href: "/dashboard/dev/notes", label: t("devDashboard.myNotes"), description: t("devDashboard.myNotesDesc"), icon: StickyNote },
    { href: "/dashboard/dev/faq", label: t("devDashboard.faqHelp"), description: t("devDashboard.faqHelpDesc"), icon: HelpCircle },
  ];

  return (
    <div className="space-y-6">
      {/* Motivational Banner */}
      <div className="rounded-xl border border-neon-blue/20 bg-neon-blue/5 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono text-sm text-muted">
              {t("devDashboard.welcomeBack")} <span className="font-semibold text-foreground">{member.name}</span>
            </p>
            <p className={`mt-1 font-mono text-lg font-bold ${message.color}`}>
              {message.text}
            </p>
          </div>
          <div className="hidden sm:block">
            <div className="flex items-center gap-2">
              <div className="h-12 w-12 rounded-full bg-neon-blue/10 flex items-center justify-center">
                <span className="font-mono text-lg font-bold text-neon-blue">{progressPercent}%</span>
              </div>
            </div>
          </div>
        </div>
        {/* Progress bar */}
        <div className="mt-4 h-2 rounded-full bg-neon-blue/10">
          <div
            className="h-2 rounded-full bg-neon-blue transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2">
              <stat.icon className="h-4 w-4 text-muted" />
              <p className="font-mono text-xs uppercase tracking-wider text-muted">{stat.label}</p>
            </div>
            <p className={`mt-2 font-mono text-2xl font-bold ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group rounded-xl border border-border bg-card p-5 transition-all hover:border-neon-blue/40 hover:shadow-[0_0_20px_rgba(var(--neon-blue),0.1)]"
          >
            <link.icon className="h-6 w-6 text-muted transition-colors group-hover:text-neon-blue" />
            <p className="mt-3 font-mono text-sm font-semibold text-foreground">{link.label}</p>
            <p className="mt-1 font-mono text-xs text-muted">{link.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
