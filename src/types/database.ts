export interface Profile {
  id: string;
  user_id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  headline: string | null;
  github_username: string | null;
  social_links: {
    twitter: string | null;
    linkedin: string | null;
    website: string | null;
  };
  stats: Record<string, unknown>;
  theme_settings: {
    primary_color: string;
    bg_color: string;
    font: string;
    layout: string;
  };
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  profile_id: string;
  github_repo_id: number;
  name: string;
  description: string | null;
  homepage_url: string | null;
  repo_url: string | null;
  tech_stack: string[];
  language: string | null;
  stars_count: number;
  forks_count: number;
  is_featured: boolean;
  sort_order: number;
  last_sync: string;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsRow {
  id: string;
  profile_id: string;
  views_count: number;
  unique_visitors: number;
  click_data: {
    repo_activity: Record<string, number>;    // { "payments-api": 45, "auth-service": 32 }
    member_activity: Record<string, number>;  // { "Carlos M.": 38, "Ana R.": 25 }
  };
  period_start: string;
  period_end: string;
  created_at: string;
  updated_at: string;
}

// ── B2B Onboarding Types ────────────────────────────────

export type OnboardingStatus = "completed" | "in_progress" | "not_started";

export interface TeamMember {
  id: string;
  name: string;
  github_username: string;
  onboarding_status: OnboardingStatus;
  joined_at: string;
  first_action_at: string | null;
  last_active_at: string;
  total_actions: number;
}

export type CIStatus = "passing" | "failing" | "no_ci";

export interface RepoHealth {
  repo_name: string;
  doc_coverage_percent: number;
  ci_status: CIStatus;
  last_commit_at: string;
  open_issues: number;
}

export interface HourlyActivity {
  date: string;
  hour: number;
  day_of_week: number;
  action_count: number;
}

// ── Activity Feed ────────────────────────────────────────

export type ActivityEventType =
  | "analyzed_repo"
  | "completed_onboarding_step"
  | "first_commit"
  | "reviewed_documentation";

export interface ActivityEvent {
  id: string;
  member_name: string;
  member_initials: string;
  event_type: ActivityEventType;
  repo_name: string | null;
  timestamp: string;
}

// ── Burndown ─────────────────────────────────────────────

export interface BurndownSnapshot {
  date: string;
  remaining_count: number;
  ideal_remaining: number;
}

// ── Goals ────────────────────────────────────────────────

export interface OnboardingGoal {
  target_completion_percent: number;
  target_date: string;
  current_completion_percent: number;
  projected_completion_date: string | null;
  days_remaining: number;
}

// ── Notification Rules ───────────────────────────────────

export interface NotificationRule {
  id: string;
  icon_name: string;
  title: string;
  description: string;
  enabled: boolean;
  category: "member" | "repo" | "ci" | "onboarding";
}

// ── Weekly Digest ────────────────────────────────────────

export interface WeeklyDigest {
  week_start: string;
  week_end: string;
  new_members_onboarded: number;
  repos_analyzed: number;
  stale_members: number;
  total_actions: number;
  prev_new_members_onboarded: number;
  prev_repos_analyzed: number;
  prev_stale_members: number;
  prev_total_actions: number;
}

// ── Onboarding Checklist ─────────────────────────────────

export type ChecklistCategory = "setup" | "docs" | "code" | "review";

export interface ChecklistStep {
  id: string;
  title: string;
  description: string;
  category: ChecklistCategory;
  required: boolean;
  order: number;
  created_at: string;
}

export interface MemberStepCompletion {
  step_id: string;
  member_name: string;
  completed_at: string;
}

export interface ChecklistData {
  steps: ChecklistStep[];
  completions: MemberStepCompletion[];
}

// ── Team Health Score ────────────────────────────────────

export interface MemberHealthScore {
  member_name: string;
  health_score: number;
  activity_score: number;
  steps_score: number;
  recency_score: number;
  progress_score: number;
  onboarding_status: OnboardingStatus;
}

// ── Audit Log ────────────────────────────────────────────

export type AuditActionType =
  | "invited_member"
  | "removed_member"
  | "assigned_repo"
  | "analyzed_repo"
  | "changed_settings"
  | "created_checklist_step"
  | "edited_checklist_step"
  | "deleted_checklist_step";

export interface AuditLogEntry {
  id: string;
  actor_name: string;
  action: AuditActionType;
  target: string;
  timestamp: string;
}

// ── Member Milestones ────────────────────────────────────

export type MilestoneType =
  | "joined"
  | "first_action"
  | "completed_step"
  | "first_commit"
  | "onboarding_completed";

export interface MemberMilestone {
  id: string;
  member_name: string;
  type: MilestoneType;
  description: string;
  timestamp: string;
}

// ── Developer View Types ─────────────────────────────────

export interface DevRepo {
  name: string;
  description: string;
  language: string;
  health_score: number;
  last_activity_at: string;
  activity_last_30_days: number[];
}

export type DevNotificationType =
  | "repo_assigned"
  | "checklist_reminder"
  | "milestone_achieved"
  | "message_from_lead";

export interface DevNotification {
  id: string;
  type: DevNotificationType;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
}

export interface DevTeamMember {
  name: string;
  github_username: string;
  role: "admin" | "member";
  onboarding_status: OnboardingStatus;
  joined_at: string;
  is_mentor: boolean;
}

export type FeedbackCategory =
  | "documentation"
  | "setup_process"
  | "team_support"
  | "tools"
  | "overall";

export interface DevFeedbackEntry {
  id: string;
  category: FeedbackCategory;
  rating: number;
  comment: string;
  submitted_at: string;
}

export interface DevDashboardData {
  member: TeamMember;
  healthScore: MemberHealthScore;
  checklist: ChecklistData;
  myCompletions: MemberStepCompletion[];
  milestones: MemberMilestone[];
  assignedRepos: DevRepo[];
  activityFeed: ActivityEvent[];
  notifications: DevNotification[];
  teamDirectory: DevTeamMember[];
  feedback: DevFeedbackEntry[];
}

// ── Daily Check-in ───────────────────────────────────────

export interface CheckinEntry {
  id: string;
  member_name: string;
  yesterday: string;
  today: string;
  blockers: string;
  submitted_at: string;
}

// ── Achievements / Badges ────────────────────────────────

export type AchievementId =
  | "first_login"
  | "first_commit"
  | "first_pr"
  | "code_reviewer"
  | "bug_hunter"
  | "speed_runner"
  | "doc_hero"
  | "team_player"
  | "full_setup"
  | "onboarding_complete";

export interface Achievement {
  id: AchievementId;
  title: string;
  description: string;
  icon_name: string;
  earned: boolean;
  earned_at: string | null;
  progress: number;
  max_progress: number;
}

// ── Bookmarks / Notes ────────────────────────────────────

export interface DevNote {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

// ── FAQ ──────────────────────────────────────────────────

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: "setup" | "process" | "tools" | "team" | "general";
  helpful_count: number;
}

export interface DevQuestion {
  id: string;
  question: string;
  asked_at: string;
  answered: boolean;
  answer: string | null;
  answered_by: string | null;
}

// ── PR Tracker ───────────────────────────────────────────

export type PRStatus = "open" | "merged" | "closed";

export interface DevPullRequest {
  id: string;
  title: string;
  repo_name: string;
  status: PRStatus;
  created_at: string;
  merged_at: string | null;
  review_count: number;
  additions: number;
  deletions: number;
}

export interface DevReviewGiven {
  id: string;
  pr_title: string;
  repo_name: string;
  author_name: string;
  reviewed_at: string;
  approved: boolean;
}

// ── Auto-Generated Documentation ─────────────────────────

export type ReportType =
  | "team_status"
  | "member_onboarding"
  | "checklist_export"
  | "my_progress"
  | "setup_guide"
  | "weekly_summary";

export interface GeneratedReport {
  id: string;
  type: ReportType;
  title: string;
  generated_at: string;
}

export interface TeamStatusReportData {
  generated_at: string;
  org_name: string;
  total_members: number;
  completed_count: number;
  in_progress_count: number;
  not_started_count: number;
  avg_health_score: number;
  avg_days_to_complete: number;
  checklist_completion_percent: number;
  members: TeamMember[];
  healthScores: MemberHealthScore[];
  checklist: ChecklistData;
  highlights: string[];
  risks: string[];
}

export interface MemberReportData {
  generated_at: string;
  member: TeamMember;
  healthScore: MemberHealthScore;
  completedSteps: ChecklistStep[];
  pendingSteps: ChecklistStep[];
  milestones: MemberMilestone[];
  recentActivity: ActivityEvent[];
  strengths: string[];
  recommendations: string[];
}

export interface SetupGuideData {
  repo_name: string;
  language: string;
  description: string;
  prerequisites: string[];
  steps: { order: number; title: string; command?: string; description: string }[];
  env_variables: { name: string; description: string; example: string }[];
  useful_commands: { command: string; description: string }[];
}

export interface WeeklySummaryData {
  week_label: string;
  member_name: string;
  steps_completed_this_week: number;
  total_actions_this_week: number;
  repos_worked_on: string[];
  milestones_achieved: string[];
  next_steps: string[];
  streak_days: number;
}

// ── Dashboard Data Envelope ──────────────────────────────

export interface AnalyticsDashboardData {
  daily: AnalyticsRow[];
  members: TeamMember[];
  repos: RepoHealth[];
  hourlyActivity: HourlyActivity[];
  activityFeed: ActivityEvent[];
  burndown: BurndownSnapshot[];
  goal: OnboardingGoal;
  notificationRules: NotificationRule[];
  weeklyDigest: WeeklyDigest;
  checklist: ChecklistData;
  healthScores: MemberHealthScore[];
  auditLog: AuditLogEntry[];
  milestones: MemberMilestone[];
}
