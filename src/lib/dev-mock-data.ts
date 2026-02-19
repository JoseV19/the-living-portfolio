import type {
  TeamMember,
  MemberHealthScore,
  ChecklistStep,
  MemberStepCompletion,
  MemberMilestone,
  ActivityEvent,
  DevRepo,
  DevNotification,
  DevTeamMember,
  DevFeedbackEntry,
  DevDashboardData,
  CheckinEntry,
  Achievement,
  DevNote,
  FAQItem,
  DevQuestion,
  DevPullRequest,
  DevReviewGiven,
} from "@/types/database";

const DAY = 86400000;
const HOUR = 3600000;

export const CURRENT_DEV_NAME = "Diego L.";

// ── Checklist Steps (same 8 as admin) ────────────────────

function generateSteps(): ChecklistStep[] {
  const now = Date.now();
  return [
    { id: "step-0", title: "Set up local development environment", description: "Clone repos, install dependencies, configure IDE", category: "setup", required: true, order: 1, created_at: new Date(now - 60 * DAY).toISOString() },
    { id: "step-1", title: "Configure SSH keys and access tokens", description: "Set up GitHub SSH keys and personal access tokens", category: "setup", required: true, order: 2, created_at: new Date(now - 60 * DAY).toISOString() },
    { id: "step-2", title: "Read architecture overview document", description: "Review the system architecture and key design decisions", category: "docs", required: true, order: 3, created_at: new Date(now - 60 * DAY).toISOString() },
    { id: "step-3", title: "Review API documentation", description: "Familiarize with API endpoints, auth flow, and data models", category: "docs", required: true, order: 4, created_at: new Date(now - 60 * DAY).toISOString() },
    { id: "step-4", title: "Complete first code review", description: "Review and approve at least one pull request", category: "code", required: true, order: 5, created_at: new Date(now - 60 * DAY).toISOString() },
    { id: "step-5", title: "Submit first pull request", description: "Make a small contribution and get it merged", category: "code", required: true, order: 6, created_at: new Date(now - 60 * DAY).toISOString() },
    { id: "step-6", title: "Pass code review workshop", description: "Complete the internal code review best practices workshop", category: "review", required: false, order: 7, created_at: new Date(now - 60 * DAY).toISOString() },
    { id: "step-7", title: "Set up monitoring dashboards", description: "Configure personal monitoring dashboards for assigned services", category: "setup", required: false, order: 8, created_at: new Date(now - 60 * DAY).toISOString() },
  ];
}

// Diego has completed 5/8 steps
function generateDiegoCompletions(steps: ChecklistStep[]): MemberStepCompletion[] {
  const now = Date.now();
  const completions: MemberStepCompletion[] = [];
  for (let i = 0; i < 5; i++) {
    completions.push({
      step_id: steps[i].id,
      member_name: CURRENT_DEV_NAME,
      completed_at: new Date(now - (50 - i * 8) * DAY).toISOString(),
    });
  }
  return completions;
}

// ── Member ───────────────────────────────────────────────

function generateCurrentMember(): TeamMember {
  const now = Date.now();
  return {
    id: "m2",
    name: CURRENT_DEV_NAME,
    github_username: "diegol",
    onboarding_status: "in_progress",
    joined_at: new Date(now - 55 * DAY).toISOString(),
    first_action_at: new Date(now - 54 * DAY).toISOString(),
    last_active_at: new Date(now - 2 * DAY).toISOString(),
    total_actions: 42,
  };
}

function generateHealthScore(): MemberHealthScore {
  return {
    member_name: CURRENT_DEV_NAME,
    health_score: 68,
    activity_score: 72,
    steps_score: 63,
    recency_score: 80,
    progress_score: 55,
    onboarding_status: "in_progress",
  };
}

// ── Milestones ───────────────────────────────────────────

function generateMilestones(): MemberMilestone[] {
  const now = Date.now();
  return [
    { id: "ms-1", member_name: CURRENT_DEV_NAME, type: "joined", description: "Joined the team", timestamp: new Date(now - 55 * DAY).toISOString() },
    { id: "ms-2", member_name: CURRENT_DEV_NAME, type: "first_action", description: "First action — cloned repository", timestamp: new Date(now - 54 * DAY).toISOString() },
    { id: "ms-3", member_name: CURRENT_DEV_NAME, type: "completed_step", description: "Set up local development environment", timestamp: new Date(now - 50 * DAY).toISOString() },
    { id: "ms-4", member_name: CURRENT_DEV_NAME, type: "completed_step", description: "Configured SSH keys and access tokens", timestamp: new Date(now - 42 * DAY).toISOString() },
    { id: "ms-5", member_name: CURRENT_DEV_NAME, type: "completed_step", description: "Read architecture overview document", timestamp: new Date(now - 34 * DAY).toISOString() },
    { id: "ms-6", member_name: CURRENT_DEV_NAME, type: "first_commit", description: "First commit to frontend-app", timestamp: new Date(now - 30 * DAY).toISOString() },
    { id: "ms-7", member_name: CURRENT_DEV_NAME, type: "completed_step", description: "Reviewed API documentation", timestamp: new Date(now - 26 * DAY).toISOString() },
    { id: "ms-8", member_name: CURRENT_DEV_NAME, type: "completed_step", description: "Completed first code review", timestamp: new Date(now - 18 * DAY).toISOString() },
  ];
}

// ── Assigned Repos ───────────────────────────────────────

function generateAssignedRepos(): DevRepo[] {
  const now = Date.now();
  return [
    {
      name: "payments-api",
      description: "Core payments processing service with Stripe integration",
      language: "TypeScript",
      health_score: 92,
      last_activity_at: new Date(now - 1 * DAY).toISOString(),
      activity_last_30_days: [3,5,2,4,6,3,0,4,5,7,3,2,1,4,6,5,3,2,4,7,8,3,2,5,4,6,3,2,5,4],
    },
    {
      name: "frontend-app",
      description: "Main customer-facing React application",
      language: "TypeScript",
      health_score: 78,
      last_activity_at: new Date(now - 2 * DAY).toISOString(),
      activity_last_30_days: [2,3,1,4,2,5,0,3,4,2,6,3,1,2,5,4,3,2,1,4,5,6,2,3,1,4,3,5,2,3],
    },
    {
      name: "notification-svc",
      description: "Email, SMS, and push notification microservice",
      language: "Go",
      health_score: 65,
      last_activity_at: new Date(now - 5 * DAY).toISOString(),
      activity_last_30_days: [1,0,2,1,0,3,0,1,2,0,1,3,0,2,1,0,1,2,0,3,1,0,2,1,0,1,2,0,1,2],
    },
  ];
}

// ── Activity Feed (Diego only) ───────────────────────────

function generateActivityFeed(): ActivityEvent[] {
  const now = Date.now();
  return [
    { id: "e1", member_name: CURRENT_DEV_NAME, member_initials: "DL", event_type: "analyzed_repo", repo_name: "payments-api", timestamp: new Date(now - 2 * DAY).toISOString() },
    { id: "e2", member_name: CURRENT_DEV_NAME, member_initials: "DL", event_type: "completed_onboarding_step", repo_name: null, timestamp: new Date(now - 5 * DAY).toISOString() },
    { id: "e3", member_name: CURRENT_DEV_NAME, member_initials: "DL", event_type: "first_commit", repo_name: "frontend-app", timestamp: new Date(now - 8 * DAY).toISOString() },
    { id: "e4", member_name: CURRENT_DEV_NAME, member_initials: "DL", event_type: "reviewed_documentation", repo_name: "notification-svc", timestamp: new Date(now - 12 * DAY).toISOString() },
    { id: "e5", member_name: CURRENT_DEV_NAME, member_initials: "DL", event_type: "analyzed_repo", repo_name: "frontend-app", timestamp: new Date(now - 15 * DAY).toISOString() },
  ];
}

// ── Notifications ────────────────────────────────────────

function generateNotifications(): DevNotification[] {
  const now = Date.now();
  return [
    { id: "n1", type: "message_from_lead", title: "Message from Carlos M.", description: "Great progress on the payments-api review! Let me know if you need help with the next steps.", timestamp: new Date(now - 2 * HOUR).toISOString(), read: false },
    { id: "n2", type: "checklist_reminder", title: "Checklist reminder", description: "You haven't completed 'Submit first pull request' yet. This step is required.", timestamp: new Date(now - 8 * HOUR).toISOString(), read: false },
    { id: "n3", type: "milestone_achieved", title: "Milestone achieved!", description: "You completed your first code review — keep going!", timestamp: new Date(now - 1 * DAY).toISOString(), read: false },
    { id: "n4", type: "repo_assigned", title: "New repo assigned", description: "You've been assigned to notification-svc. Check it out in My Repos.", timestamp: new Date(now - 2 * DAY).toISOString(), read: false },
    { id: "n5", type: "message_from_lead", title: "Message from Carlos M.", description: "Welcome to the team! I'll be your mentor. Feel free to reach out anytime.", timestamp: new Date(now - 5 * DAY).toISOString(), read: true },
    { id: "n6", type: "checklist_reminder", title: "Checklist reminder", description: "Don't forget to review the API documentation. It will help with your first PR.", timestamp: new Date(now - 8 * DAY).toISOString(), read: true },
    { id: "n7", type: "milestone_achieved", title: "First commit!", description: "Congratulations on your first commit to frontend-app!", timestamp: new Date(now - 10 * DAY).toISOString(), read: true },
    { id: "n8", type: "repo_assigned", title: "New repo assigned", description: "You've been assigned to frontend-app.", timestamp: new Date(now - 15 * DAY).toISOString(), read: true },
    { id: "n9", type: "milestone_achieved", title: "Setup complete", description: "You've completed the local development environment setup!", timestamp: new Date(now - 20 * DAY).toISOString(), read: true },
    { id: "n10", type: "repo_assigned", title: "New repo assigned", description: "You've been assigned to payments-api. Start by reading the README.", timestamp: new Date(now - 25 * DAY).toISOString(), read: true },
  ];
}

// ── Team Directory ───────────────────────────────────────

function generateTeamDirectory(): DevTeamMember[] {
  const now = Date.now();
  return [
    { name: "Carlos M.", github_username: "carlosm", role: "admin", onboarding_status: "completed", joined_at: new Date(now - 85 * DAY).toISOString(), is_mentor: true },
    { name: "Ana R.", github_username: "anar", role: "admin", onboarding_status: "completed", joined_at: new Date(now - 72 * DAY).toISOString(), is_mentor: false },
    { name: CURRENT_DEV_NAME, github_username: "diegol", role: "member", onboarding_status: "in_progress", joined_at: new Date(now - 55 * DAY).toISOString(), is_mentor: false },
    { name: "Sofia P.", github_username: "sofiap", role: "member", onboarding_status: "in_progress", joined_at: new Date(now - 40 * DAY).toISOString(), is_mentor: false },
    { name: "Marco V.", github_username: "marcov", role: "member", onboarding_status: "in_progress", joined_at: new Date(now - 30 * DAY).toISOString(), is_mentor: false },
    { name: "Laura G.", github_username: "laurag", role: "member", onboarding_status: "not_started", joined_at: new Date(now - 5 * DAY).toISOString(), is_mentor: false },
  ];
}

// ── Feedback ─────────────────────────────────────────────

function generateFeedback(): DevFeedbackEntry[] {
  const now = Date.now();
  return [
    { id: "fb1", category: "documentation", rating: 4, comment: "The architecture overview document was very helpful. Would love more diagrams though.", submitted_at: new Date(now - 30 * DAY).toISOString() },
    { id: "fb2", category: "setup_process", rating: 3, comment: "Setting up the local environment took a while. Some dependencies were outdated in the README.", submitted_at: new Date(now - 45 * DAY).toISOString() },
  ];
}

// ── Check-ins ────────────────────────────────────────────

export function generateCheckins(): CheckinEntry[] {
  const now = Date.now();
  return [
    { id: "ci1", member_name: CURRENT_DEV_NAME, yesterday: "Reviewed payments-api architecture docs and set up local environment.", today: "Start working on first code review for frontend-app PR #142.", blockers: "None", submitted_at: new Date(now - 0 * DAY).toISOString() },
    { id: "ci2", member_name: CURRENT_DEV_NAME, yesterday: "Completed API documentation review. Explored auth-service endpoints.", today: "Set up monitoring dashboards and review notification-svc docs.", blockers: "Waiting for access to Grafana dashboard — asked Carlos.", submitted_at: new Date(now - 1 * DAY).toISOString() },
    { id: "ci3", member_name: CURRENT_DEV_NAME, yesterday: "Read through the API docs. Tested a few endpoints with Postman.", today: "Complete API documentation checklist step and start code review.", blockers: "None", submitted_at: new Date(now - 2 * DAY).toISOString() },
    { id: "ci4", member_name: CURRENT_DEV_NAME, yesterday: "Finished reading architecture overview. Made notes on key patterns.", today: "Start reviewing API documentation.", blockers: "None", submitted_at: new Date(now - 3 * DAY).toISOString() },
    { id: "ci5", member_name: CURRENT_DEV_NAME, yesterday: "Set up SSH keys and configured access tokens for all repos.", today: "Read architecture overview document.", blockers: "Had issues with SSH key permissions — resolved with Carlos's help.", submitted_at: new Date(now - 5 * DAY).toISOString() },
  ];
}

// ── Achievements ─────────────────────────────────────────

export function generateAchievements(): Achievement[] {
  const now = Date.now();
  return [
    { id: "first_login", title: "First Steps", description: "Log in to the platform for the first time", icon_name: "LogIn", earned: true, earned_at: new Date(now - 55 * DAY).toISOString(), progress: 1, max_progress: 1 },
    { id: "full_setup", title: "Setup Master", description: "Complete all setup checklist steps", icon_name: "Monitor", earned: true, earned_at: new Date(now - 42 * DAY).toISOString(), progress: 2, max_progress: 2 },
    { id: "doc_hero", title: "Documentation Hero", description: "Review all required documentation", icon_name: "BookOpen", earned: true, earned_at: new Date(now - 26 * DAY).toISOString(), progress: 2, max_progress: 2 },
    { id: "first_commit", title: "First Blood", description: "Make your first commit to any repo", icon_name: "GitCommit", earned: true, earned_at: new Date(now - 30 * DAY).toISOString(), progress: 1, max_progress: 1 },
    { id: "code_reviewer", title: "Code Reviewer", description: "Complete 3 code reviews", icon_name: "Eye", earned: false, earned_at: null, progress: 1, max_progress: 3 },
    { id: "first_pr", title: "Pull Request Pioneer", description: "Get your first PR merged", icon_name: "GitPullRequest", earned: false, earned_at: null, progress: 0, max_progress: 1 },
    { id: "bug_hunter", title: "Bug Hunter", description: "Report or fix 3 bugs", icon_name: "Bug", earned: false, earned_at: null, progress: 1, max_progress: 3 },
    { id: "speed_runner", title: "Speed Runner", description: "Complete onboarding in under 30 days", icon_name: "Zap", earned: false, earned_at: null, progress: 0, max_progress: 1 },
    { id: "team_player", title: "Team Player", description: "Help 2 other team members with their onboarding", icon_name: "Users", earned: false, earned_at: null, progress: 0, max_progress: 2 },
    { id: "onboarding_complete", title: "Graduation", description: "Complete all required onboarding steps", icon_name: "GraduationCap", earned: false, earned_at: null, progress: 5, max_progress: 8 },
  ];
}

// ── Notes ────────────────────────────────────────────────

export function generateNotes(): DevNote[] {
  const now = Date.now();
  return [
    { id: "note1", title: "Payments API Architecture", content: "The payments-api uses a hexagonal architecture pattern. Key modules: handlers (HTTP layer), services (business logic), repositories (data access). Stripe webhook events are processed through a queue system.", pinned: true, created_at: new Date(now - 40 * DAY).toISOString(), updated_at: new Date(now - 35 * DAY).toISOString() },
    { id: "note2", title: "Useful aliases", content: "git lg = git log --oneline --graph\nnpm run dev:debug = starts with debugger\ndocker compose up -d = start all services in background", pinned: true, created_at: new Date(now - 30 * DAY).toISOString(), updated_at: new Date(now - 30 * DAY).toISOString() },
    { id: "note3", title: "Meeting notes - Architecture review", content: "Key takeaways:\n- Moving to event-driven architecture for notification-svc\n- Frontend-app will migrate to server components\n- New CI/CD pipeline planned for Q2\n- Ask Carlos about the monitoring migration", pinned: false, created_at: new Date(now - 20 * DAY).toISOString(), updated_at: new Date(now - 20 * DAY).toISOString() },
  ];
}

// ── FAQ ──────────────────────────────────────────────────

export function generateFAQ(): FAQItem[] {
  return [
    { id: "faq1", question: "How do I get access to the staging environment?", answer: "Ask your mentor or any admin to add your SSH key to the staging server. You'll also need VPN access — request it through the IT portal.", category: "setup", helpful_count: 12 },
    { id: "faq2", question: "What's the PR review process?", answer: "1. Create a branch from main\n2. Open a PR with a description\n3. Request review from at least 1 team member\n4. Address feedback\n5. Squash and merge once approved\n\nPRs should be small and focused. Aim for under 400 lines changed.", category: "process", helpful_count: 18 },
    { id: "faq3", question: "How do I run the full test suite?", answer: "For each repo:\n- payments-api: `npm test`\n- frontend-app: `npm test` (unit) or `npm run e2e` (e2e)\n- notification-svc: `go test ./...`\n\nCI runs all tests automatically on PR creation.", category: "tools", helpful_count: 15 },
    { id: "faq4", question: "Who should I ask if I'm stuck?", answer: "1. Your assigned mentor (Carlos M.) is your first point of contact\n2. For repo-specific questions, check the #dev-help Slack channel\n3. For infrastructure issues, ping the #ops channel\n4. For urgent production issues, follow the incident response runbook", category: "team", helpful_count: 22 },
    { id: "faq5", question: "How do I set up the development database?", answer: "1. Install PostgreSQL 15+\n2. Create a database: `createdb kitsune_dev`\n3. Copy `.env.example` to `.env.local`\n4. Run migrations: `npm run db:migrate`\n5. Seed data: `npm run db:seed`\n\nAlternatively, use Docker: `docker compose up db`", category: "setup", helpful_count: 20 },
    { id: "faq6", question: "What coding standards should I follow?", answer: "- TypeScript strict mode is enabled\n- ESLint + Prettier are configured (run `npm run lint`)\n- Follow existing patterns in the codebase\n- Write tests for new features\n- Use conventional commit messages (feat:, fix:, docs:, etc.)", category: "process", helpful_count: 14 },
    { id: "faq7", question: "How does the deployment process work?", answer: "We use a trunk-based development model:\n- main branch is always deployable\n- PRs merged to main auto-deploy to staging\n- Production releases are tagged and deployed via GitHub Actions\n- Rollbacks are done by reverting the commit and redeploying", category: "process", helpful_count: 10 },
  ];
}

export function generateDevQuestions(): DevQuestion[] {
  const now = Date.now();
  return [
    { id: "dq1", question: "Is there a shared Postman collection for the API?", asked_at: new Date(now - 20 * DAY).toISOString(), answered: true, answer: "Yes! Check the payments-api repo under /docs/postman. Import the collection and environment files.", answered_by: "Carlos M." },
    { id: "dq2", question: "How do I access the error tracking dashboard?", asked_at: new Date(now - 10 * DAY).toISOString(), answered: true, answer: "We use Sentry. Your account should have been created automatically — check your email. If not, ask Ana R. for an invite.", answered_by: "Ana R." },
    { id: "dq3", question: "Can I use a different IDE or is VS Code required?", asked_at: new Date(now - 5 * DAY).toISOString(), answered: false, answer: null, answered_by: null },
  ];
}

// ── PR Tracker ───────────────────────────────────────────

export function generatePullRequests(): DevPullRequest[] {
  const now = Date.now();
  return [
    { id: "pr1", title: "Fix payment webhook retry logic", repo_name: "payments-api", status: "open", created_at: new Date(now - 1 * DAY).toISOString(), merged_at: null, review_count: 0, additions: 45, deletions: 12 },
    { id: "pr2", title: "Add loading states to checkout form", repo_name: "frontend-app", status: "open", created_at: new Date(now - 3 * DAY).toISOString(), merged_at: null, review_count: 1, additions: 82, deletions: 15 },
    { id: "pr3", title: "Update API error handling middleware", repo_name: "payments-api", status: "merged", created_at: new Date(now - 10 * DAY).toISOString(), merged_at: new Date(now - 8 * DAY).toISOString(), review_count: 2, additions: 120, deletions: 45 },
    { id: "pr4", title: "Fix notification template rendering", repo_name: "notification-svc", status: "merged", created_at: new Date(now - 18 * DAY).toISOString(), merged_at: new Date(now - 16 * DAY).toISOString(), review_count: 1, additions: 35, deletions: 8 },
    { id: "pr5", title: "Add unit tests for user service", repo_name: "frontend-app", status: "merged", created_at: new Date(now - 25 * DAY).toISOString(), merged_at: new Date(now - 23 * DAY).toISOString(), review_count: 2, additions: 210, deletions: 5 },
    { id: "pr6", title: "Refactor auth token validation", repo_name: "payments-api", status: "closed", created_at: new Date(now - 30 * DAY).toISOString(), merged_at: null, review_count: 3, additions: 95, deletions: 60 },
  ];
}

export function generateReviewsGiven(): DevReviewGiven[] {
  const now = Date.now();
  return [
    { id: "rv1", pr_title: "Add rate limiting to API endpoints", repo_name: "payments-api", author_name: "Carlos M.", reviewed_at: new Date(now - 2 * DAY).toISOString(), approved: true },
    { id: "rv2", pr_title: "Update dashboard layout components", repo_name: "frontend-app", author_name: "Sofia P.", reviewed_at: new Date(now - 7 * DAY).toISOString(), approved: true },
    { id: "rv3", pr_title: "Fix email template encoding issue", repo_name: "notification-svc", author_name: "Ana R.", reviewed_at: new Date(now - 15 * DAY).toISOString(), approved: false },
  ];
}

// ── Main Generator ───────────────────────────────────────

export function generateDevDashboardData(): DevDashboardData {
  const steps = generateSteps();
  const myCompletions = generateDiegoCompletions(steps);

  return {
    member: generateCurrentMember(),
    healthScore: generateHealthScore(),
    checklist: { steps, completions: myCompletions },
    myCompletions,
    milestones: generateMilestones(),
    assignedRepos: generateAssignedRepos(),
    activityFeed: generateActivityFeed(),
    notifications: generateNotifications(),
    teamDirectory: generateTeamDirectory(),
    feedback: generateFeedback(),
  };
}
