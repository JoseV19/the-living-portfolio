import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AnalyticsDashboard from "@/components/dashboard/AnalyticsDashboard";
import type {
  AnalyticsRow,
  AnalyticsDashboardData,
  TeamMember,
  OnboardingStatus,
  RepoHealth,
  CIStatus,
  HourlyActivity,
  ActivityEvent,
  ActivityEventType,
  BurndownSnapshot,
  OnboardingGoal,
  NotificationRule,
  WeeklyDigest,
  ChecklistData,
  ChecklistStep,
  ChecklistCategory,
  MemberStepCompletion,
  MemberHealthScore,
  AuditLogEntry,
  AuditActionType,
  MemberMilestone,
} from "@/types/database";

const REPOS = ["payments-api", "auth-service", "frontend-app", "notification-svc", "data-pipeline"];
const MEMBERS = ["Carlos M.", "Ana R.", "Diego L.", "Sofia P.", "Marco V.", "Laura G."];
const DAY = 86400000;

function generateMockAnalytics(): AnalyticsRow[] {
  const days = 90;
  const rows: AnalyticsRow[] = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];

    const viewsCount = 3 + Math.floor(Math.random() * 10);
    const activeMembers = 2 + Math.floor(Math.random() * 7);

    const repoActivity: Record<string, number> = {};
    for (const repo of REPOS) {
      repoActivity[repo] = Math.floor(Math.random() * 12) + 1;
    }

    const memberActivity: Record<string, number> = {};
    for (const member of MEMBERS) {
      memberActivity[member] = Math.floor(Math.random() * 10) + 1;
    }

    rows.push({
      id: `a${i}`,
      profile_id: "prof1",
      views_count: viewsCount,
      unique_visitors: activeMembers,
      click_data: { repo_activity: repoActivity, member_activity: memberActivity },
      period_start: dateStr,
      period_end: dateStr,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }
  return rows;
}

function generateMockMembers(): TeamMember[] {
  const now = Date.now();

  const memberData: Array<{
    name: string;
    status: OnboardingStatus;
    joinedDaysAgo: number;
    firstActionDelay: number | null;
    lastActiveDaysAgo: number;
    totalActions: number;
  }> = [
    { name: "Carlos M.", status: "completed", joinedDaysAgo: 85, firstActionDelay: 1, lastActiveDaysAgo: 0, totalActions: 87 },
    { name: "Ana R.", status: "completed", joinedDaysAgo: 72, firstActionDelay: 2, lastActiveDaysAgo: 1, totalActions: 64 },
    { name: "Diego L.", status: "in_progress", joinedDaysAgo: 55, firstActionDelay: 1, lastActiveDaysAgo: 2, totalActions: 42 },
    { name: "Sofia P.", status: "in_progress", joinedDaysAgo: 40, firstActionDelay: 3, lastActiveDaysAgo: 10, totalActions: 28 },
    { name: "Marco V.", status: "in_progress", joinedDaysAgo: 30, firstActionDelay: 2, lastActiveDaysAgo: 12, totalActions: 15 },
    { name: "Laura G.", status: "not_started", joinedDaysAgo: 5, firstActionDelay: null, lastActiveDaysAgo: 5, totalActions: 0 },
  ];

  return memberData.map((m, i) => ({
    id: `m${i}`,
    name: m.name,
    github_username: m.name.toLowerCase().replace(/[^a-z]/g, ""),
    onboarding_status: m.status,
    joined_at: new Date(now - m.joinedDaysAgo * DAY).toISOString(),
    first_action_at: m.firstActionDelay !== null
      ? new Date(now - (m.joinedDaysAgo - m.firstActionDelay) * DAY).toISOString()
      : null,
    last_active_at: new Date(now - m.lastActiveDaysAgo * DAY).toISOString(),
    total_actions: m.totalActions,
  }));
}

function generateMockRepos(): RepoHealth[] {
  const reposData: Array<{ name: string; docCoverage: number; ci: CIStatus; commitDaysAgo: number; issues: number }> = [
    { name: "payments-api", docCoverage: 92, ci: "passing", commitDaysAgo: 0, issues: 3 },
    { name: "auth-service", docCoverage: 78, ci: "passing", commitDaysAgo: 1, issues: 7 },
    { name: "frontend-app", docCoverage: 65, ci: "failing", commitDaysAgo: 0, issues: 12 },
    { name: "notification-svc", docCoverage: 45, ci: "passing", commitDaysAgo: 3, issues: 5 },
    { name: "data-pipeline", docCoverage: 30, ci: "no_ci", commitDaysAgo: 8, issues: 2 },
  ];

  return reposData.map((r) => ({
    repo_name: r.name,
    doc_coverage_percent: r.docCoverage,
    ci_status: r.ci,
    last_commit_at: new Date(Date.now() - r.commitDaysAgo * DAY).toISOString(),
    open_issues: r.issues,
  }));
}

function generateMockHourlyActivity(): HourlyActivity[] {
  const entries: HourlyActivity[] = [];
  const now = new Date();

  for (let dayOffset = 89; dayOffset >= 0; dayOffset--) {
    const date = new Date(now);
    date.setDate(date.getDate() - dayOffset);
    const dateStr = date.toISOString().split("T")[0];
    const dayOfWeek = date.getDay();

    for (let hour = 0; hour < 24; hour++) {
      const isBusinessHour = hour >= 9 && hour <= 18;
      const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;

      let actionCount = 0;
      if (isWeekday && isBusinessHour) actionCount = 3 + Math.floor(Math.random() * 8);
      else if (isWeekday) actionCount = Math.floor(Math.random() * 2);
      else if (isBusinessHour) actionCount = Math.floor(Math.random() * 3);

      entries.push({ date: dateStr, hour, day_of_week: dayOfWeek, action_count: actionCount });
    }
  }
  return entries;
}

function getInitials(name: string): string {
  return name.split(/\s+/).map((w) => w[0]).join("").toUpperCase();
}

function generateMockActivityFeed(): ActivityEvent[] {
  const now = Date.now();
  const eventTypes: ActivityEventType[] = ["analyzed_repo", "completed_onboarding_step", "first_commit", "reviewed_documentation"];
  const events: ActivityEvent[] = [];

  for (let i = 0; i < 20; i++) {
    const member = MEMBERS[Math.floor(Math.random() * MEMBERS.length)];
    const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const repo = eventType === "completed_onboarding_step" ? null : REPOS[Math.floor(Math.random() * REPOS.length)];
    const minutesAgo = Math.floor(Math.random() * 60) + 1;

    events.push({
      id: `evt${i}`,
      member_name: member,
      member_initials: getInitials(member),
      event_type: eventType,
      repo_name: repo,
      timestamp: new Date(now - minutesAgo * 60000).toISOString(),
    });
  }

  return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

function generateMockBurndown(): BurndownSnapshot[] {
  const totalMembers = 6;
  // Completion days (days from start when each member completed): Carlos=1d, Ana=15d, Diego=not yet, Sofia=not yet, Marco=not yet, Laura=not yet
  const completionDaysFromStart = [1, 15];
  const snapshots: BurndownSnapshot[] = [];
  const totalDays = 90;

  for (let day = 0; day <= totalDays; day++) {
    const date = new Date(Date.now() - (totalDays - day) * DAY);
    const dateStr = date.toISOString().split("T")[0];

    const completed = completionDaysFromStart.filter((d) => day >= d).length;
    const remaining = totalMembers - completed;
    const idealRemaining = Math.max(0, Math.round(totalMembers * (1 - day / totalDays) * 10) / 10);

    snapshots.push({ date: dateStr, remaining_count: remaining, ideal_remaining: idealRemaining });
  }

  return snapshots;
}

function generateMockGoal(): OnboardingGoal {
  const totalMembers = 6;
  const completed = 2;
  const targetDate = new Date(Date.now() + 5 * DAY);
  const daysRemaining = 5;
  const daysElapsed = 85;
  const ratePerDay = completed / daysElapsed;
  const daysToComplete = ratePerDay > 0 ? Math.ceil((totalMembers - completed) / ratePerDay) : null;
  const projectedDate = daysToComplete ? new Date(Date.now() + daysToComplete * DAY) : null;

  return {
    target_completion_percent: 100,
    target_date: targetDate.toISOString().split("T")[0],
    current_completion_percent: Math.round((completed / totalMembers) * 100),
    projected_completion_date: projectedDate ? projectedDate.toISOString().split("T")[0] : null,
    days_remaining: daysRemaining,
  };
}

function generateMockNotificationRules(): NotificationRule[] {
  return [
    { id: "nr1", icon_name: "UserX", title: "Inactive Member Alert", description: "Alert when a member is inactive for 7+ days", enabled: true, category: "member" },
    { id: "nr2", icon_name: "XCircle", title: "CI Failure Alert", description: "Alert when any repo CI status changes to failing", enabled: true, category: "ci" },
    { id: "nr3", icon_name: "Clock", title: "Stale Onboarding", description: "Alert when a member hasn't progressed in 14 days", enabled: false, category: "onboarding" },
    { id: "nr4", icon_name: "UserPlus", title: "New Member Joined", description: "Alert when a new team member is added", enabled: true, category: "member" },
    { id: "nr5", icon_name: "FileWarning", title: "Low Doc Coverage", description: "Alert when repo doc coverage drops below 50%", enabled: false, category: "repo" },
  ];
}

function generateMockWeeklyDigest(daily: AnalyticsRow[]): WeeklyDigest {
  const last7 = daily.slice(-7);
  const prev7 = daily.slice(-14, -7);

  const sumActions = (rows: AnalyticsRow[]) =>
    rows.reduce((sum, d) => {
      const repo = Object.values(d.click_data?.repo_activity ?? {}).reduce((a, b) => a + b, 0);
      return sum + repo;
    }, 0);

  const thisWeekEnd = new Date();
  const thisWeekStart = new Date(thisWeekEnd);
  thisWeekStart.setDate(thisWeekStart.getDate() - 6);

  return {
    week_start: thisWeekStart.toISOString().split("T")[0],
    week_end: thisWeekEnd.toISOString().split("T")[0],
    new_members_onboarded: 1,
    repos_analyzed: last7.reduce((s, d) => s + d.views_count, 0),
    stale_members: 2,
    total_actions: sumActions(last7),
    prev_new_members_onboarded: 0,
    prev_repos_analyzed: prev7.reduce((s, d) => s + d.views_count, 0),
    prev_stale_members: 1,
    prev_total_actions: sumActions(prev7),
  };
}

const CHECKLIST_STEPS_DATA: Array<{
  title: string;
  description: string;
  category: ChecklistCategory;
  required: boolean;
}> = [
  { title: "Set up local development environment", description: "Clone repos, install dependencies, configure IDE", category: "setup", required: true },
  { title: "Configure SSH keys and access tokens", description: "Set up GitHub SSH keys and personal access tokens", category: "setup", required: true },
  { title: "Read architecture overview document", description: "Review the system architecture and key design decisions", category: "docs", required: true },
  { title: "Review API documentation", description: "Familiarize with API endpoints, auth flow, and data models", category: "docs", required: true },
  { title: "Complete first code review", description: "Review and approve at least one pull request", category: "code", required: true },
  { title: "Submit first pull request", description: "Make a small contribution and get it merged", category: "code", required: true },
  { title: "Pass code review workshop", description: "Complete the internal code review best practices workshop", category: "review", required: false },
  { title: "Set up monitoring dashboards", description: "Configure personal monitoring dashboards for assigned services", category: "setup", required: false },
];

function generateMockChecklist(): ChecklistData {
  const steps: ChecklistStep[] = CHECKLIST_STEPS_DATA.map((s, i) => ({
    id: `step-${i}`,
    title: s.title,
    description: s.description,
    category: s.category,
    required: s.required,
    order: i + 1,
    created_at: new Date(Date.now() - 60 * DAY).toISOString(),
  }));

  const completions: MemberStepCompletion[] = [];
  const memberCompletionCounts = [8, 7, 5, 3, 1, 0];

  MEMBERS.forEach((member, mi) => {
    const count = memberCompletionCounts[mi];
    for (let si = 0; si < count && si < steps.length; si++) {
      completions.push({
        step_id: steps[si].id,
        member_name: member,
        completed_at: new Date(Date.now() - (60 - si * 5 - mi * 8) * DAY).toISOString(),
      });
    }
  });

  return { steps, completions };
}

function generateMockHealthScores(
  members: TeamMember[],
  checklist: ChecklistData
): MemberHealthScore[] {
  const now = Date.now();
  const totalSteps = checklist.steps.length;
  const maxActions = 87;

  return members.map((m) => {
    const activityScore = Math.min(100, Math.round((m.total_actions / maxActions) * 100));
    const memberCompletions = checklist.completions.filter((c) => c.member_name === m.name).length;
    const stepsScore = totalSteps > 0 ? Math.round((memberCompletions / totalSteps) * 100) : 0;
    const daysSinceActive = Math.floor((now - new Date(m.last_active_at).getTime()) / 86400000);
    const recencyScore = Math.max(0, Math.round(100 - (daysSinceActive / 30) * 100));
    const progressMap: Record<string, number> = { completed: 100, in_progress: 50, not_started: 0 };
    const progressScore = progressMap[m.onboarding_status] ?? 0;
    const healthScore = Math.round(
      activityScore * 0.3 + stepsScore * 0.3 + recencyScore * 0.2 + progressScore * 0.2
    );

    return {
      member_name: m.name,
      health_score: healthScore,
      activity_score: activityScore,
      steps_score: stepsScore,
      recency_score: recencyScore,
      progress_score: progressScore,
      onboarding_status: m.onboarding_status,
    };
  });
}

function generateMockAuditLog(): AuditLogEntry[] {
  const actions: Array<{ action: AuditActionType; target: string }> = [
    { action: "invited_member", target: "Laura G." },
    { action: "assigned_repo", target: "payments-api → Diego L." },
    { action: "analyzed_repo", target: "frontend-app" },
    { action: "created_checklist_step", target: "Set up local dev environment" },
    { action: "changed_settings", target: "Notification rules" },
    { action: "removed_member", target: "Inactive User" },
    { action: "assigned_repo", target: "auth-service → Sofia P." },
    { action: "analyzed_repo", target: "notification-svc" },
    { action: "edited_checklist_step", target: "Review API documentation" },
    { action: "invited_member", target: "Marco V." },
    { action: "assigned_repo", target: "data-pipeline → Ana R." },
    { action: "created_checklist_step", target: "Pass code review workshop" },
    { action: "analyzed_repo", target: "payments-api" },
    { action: "changed_settings", target: "Team visibility" },
    { action: "deleted_checklist_step", target: "Deprecated setup step" },
  ];

  return actions.map((a, i) => ({
    id: `audit-${i}`,
    actor_name: "Admin",
    action: a.action,
    target: a.target,
    timestamp: new Date(Date.now() - i * 3 * 3600000).toISOString(),
  }));
}

function generateMockMilestones(members: TeamMember[]): MemberMilestone[] {
  const milestones: MemberMilestone[] = [];
  let id = 0;

  for (const m of members) {
    milestones.push({
      id: `ms-${id++}`,
      member_name: m.name,
      type: "joined",
      description: `${m.name} joined the team`,
      timestamp: m.joined_at,
    });

    if (m.first_action_at) {
      milestones.push({
        id: `ms-${id++}`,
        member_name: m.name,
        type: "first_action",
        description: `${m.name} performed their first action`,
        timestamp: m.first_action_at,
      });
    }

    if (m.onboarding_status === "completed") {
      milestones.push({
        id: `ms-${id++}`,
        member_name: m.name,
        type: "onboarding_completed",
        description: `${m.name} completed onboarding`,
        timestamp: new Date(new Date(m.joined_at).getTime() + 14 * DAY).toISOString(),
      });
    }

    if (m.onboarding_status !== "not_started" && m.first_action_at) {
      const stepNames = ["local environment setup", "SSH key configuration", "architecture review"];
      const stepsToShow = m.onboarding_status === "completed" ? 3 : 2;
      for (let s = 0; s < stepsToShow; s++) {
        milestones.push({
          id: `ms-${id++}`,
          member_name: m.name,
          type: "completed_step",
          description: `Completed "${stepNames[s]}"`,
          timestamp: new Date(new Date(m.first_action_at).getTime() + (s + 1) * 3 * DAY).toISOString(),
        });
      }
    }
  }

  return milestones.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

function generateMockDashboardData(): AnalyticsDashboardData {
  const daily = generateMockAnalytics();
  const members = generateMockMembers();
  const checklist = generateMockChecklist();
  return {
    daily,
    members,
    repos: generateMockRepos(),
    hourlyActivity: generateMockHourlyActivity(),
    activityFeed: generateMockActivityFeed(),
    burndown: generateMockBurndown(),
    goal: generateMockGoal(),
    notificationRules: generateMockNotificationRules(),
    weeklyDigest: generateMockWeeklyDigest(daily),
    checklist,
    healthScores: generateMockHealthScores(members, checklist),
    auditLog: generateMockAuditLog(),
    milestones: generateMockMilestones(members),
  };
}

export default async function AnalyticsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const dashboardData = generateMockDashboardData();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-mono text-3xl font-bold text-foreground">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-muted">
          Track onboarding activity and repo analysis usage.
        </p>
      </div>
      <AnalyticsDashboard data={dashboardData} />
    </div>
  );
}
