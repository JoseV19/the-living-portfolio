import type {
  TeamMember,
  MemberHealthScore,
  ChecklistStep,
  MemberStepCompletion,
  MemberMilestone,
  ActivityEvent,
  TeamStatusReportData,
  MemberReportData,
  SetupGuideData,
  WeeklySummaryData,
} from "@/types/database";

const DAY = 86400000;

// ── Shared Constants ─────────────────────────────────────

const STEPS: ChecklistStep[] = [
  { id: "step-0", title: "Set up local development environment", description: "Clone repos, install dependencies, configure IDE", category: "setup", required: true, order: 1, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
  { id: "step-1", title: "Configure SSH keys and access tokens", description: "Set up GitHub SSH keys and personal access tokens", category: "setup", required: true, order: 2, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
  { id: "step-2", title: "Read architecture overview document", description: "Review the system architecture and key design decisions", category: "docs", required: true, order: 3, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
  { id: "step-3", title: "Review API documentation", description: "Familiarize with API endpoints, auth flow, and data models", category: "docs", required: true, order: 4, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
  { id: "step-4", title: "Complete first code review", description: "Review and approve at least one pull request", category: "code", required: true, order: 5, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
  { id: "step-5", title: "Submit first pull request", description: "Make a small contribution and get it merged", category: "code", required: true, order: 6, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
  { id: "step-6", title: "Pass code review workshop", description: "Complete the internal code review best practices workshop", category: "review", required: false, order: 7, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
  { id: "step-7", title: "Set up monitoring dashboards", description: "Configure personal monitoring dashboards for assigned services", category: "setup", required: false, order: 8, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
];

const MEMBER_DATA = [
  { name: "Carlos M.", status: "completed" as const, joinedDaysAgo: 85, firstActionDelay: 1, lastActiveDaysAgo: 0, totalActions: 87, stepsCompleted: 8 },
  { name: "Ana R.", status: "completed" as const, joinedDaysAgo: 72, firstActionDelay: 2, lastActiveDaysAgo: 1, totalActions: 64, stepsCompleted: 7 },
  { name: "Diego L.", status: "in_progress" as const, joinedDaysAgo: 55, firstActionDelay: 1, lastActiveDaysAgo: 2, totalActions: 42, stepsCompleted: 5 },
  { name: "Sofia P.", status: "in_progress" as const, joinedDaysAgo: 40, firstActionDelay: 3, lastActiveDaysAgo: 10, totalActions: 28, stepsCompleted: 3 },
  { name: "Marco V.", status: "in_progress" as const, joinedDaysAgo: 30, firstActionDelay: 2, lastActiveDaysAgo: 12, totalActions: 15, stepsCompleted: 1 },
  { name: "Laura G.", status: "not_started" as const, joinedDaysAgo: 5, firstActionDelay: null, lastActiveDaysAgo: 5, totalActions: 0, stepsCompleted: 0 },
];

function buildMembers(): TeamMember[] {
  const now = Date.now();
  return MEMBER_DATA.map((m, i) => ({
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

function buildCompletions(): MemberStepCompletion[] {
  const now = Date.now();
  const completions: MemberStepCompletion[] = [];
  MEMBER_DATA.forEach((m) => {
    for (let i = 0; i < m.stepsCompleted && i < STEPS.length; i++) {
      completions.push({
        step_id: STEPS[i].id,
        member_name: m.name,
        completed_at: new Date(now - (60 - i * 5) * DAY).toISOString(),
      });
    }
  });
  return completions;
}

function buildHealthScores(members: TeamMember[]): MemberHealthScore[] {
  const scores = [95, 88, 68, 45, 32, 8];
  return members.map((m, i) => ({
    member_name: m.name,
    health_score: scores[i],
    activity_score: Math.min(100, scores[i] + 5),
    steps_score: Math.round(MEMBER_DATA[i].stepsCompleted / STEPS.length * 100),
    recency_score: Math.max(0, 100 - MEMBER_DATA[i].lastActiveDaysAgo * 8),
    progress_score: scores[i],
    onboarding_status: m.onboarding_status,
  }));
}

function buildMilestones(): MemberMilestone[] {
  const now = Date.now();
  const milestones: MemberMilestone[] = [];
  MEMBER_DATA.forEach((m) => {
    milestones.push({
      id: `ms-${m.name}-joined`,
      member_name: m.name,
      type: "joined",
      description: "Joined the team",
      timestamp: new Date(now - m.joinedDaysAgo * DAY).toISOString(),
    });
    if (m.firstActionDelay !== null) {
      milestones.push({
        id: `ms-${m.name}-first`,
        member_name: m.name,
        type: "first_action",
        description: "First action taken",
        timestamp: new Date(now - (m.joinedDaysAgo - m.firstActionDelay) * DAY).toISOString(),
      });
    }
    for (let i = 0; i < m.stepsCompleted && i < STEPS.length; i++) {
      milestones.push({
        id: `ms-${m.name}-step-${i}`,
        member_name: m.name,
        type: "completed_step",
        description: `Completed: ${STEPS[i].title}`,
        timestamp: new Date(now - (m.joinedDaysAgo - m.firstActionDelay! - (i + 1) * 5) * DAY).toISOString(),
      });
    }
    if (m.status === "completed") {
      milestones.push({
        id: `ms-${m.name}-done`,
        member_name: m.name,
        type: "onboarding_completed",
        description: "Onboarding completed",
        timestamp: new Date(now - (m.joinedDaysAgo - 30) * DAY).toISOString(),
      });
    }
  });
  return milestones;
}

function buildActivityFeed(): ActivityEvent[] {
  const now = Date.now();
  const events: ActivityEvent[] = [];
  const types: Array<"analyzed_repo" | "completed_onboarding_step" | "first_commit" | "reviewed_documentation"> = [
    "analyzed_repo", "completed_onboarding_step", "first_commit", "reviewed_documentation",
  ];
  const repos = ["payments-api", "auth-service", "frontend-app", "notification-svc", "data-pipeline"];

  MEMBER_DATA.forEach((m, mi) => {
    for (let j = 0; j < 3; j++) {
      events.push({
        id: `evt-${mi}-${j}`,
        member_name: m.name,
        member_initials: m.name.split(" ").map((n) => n[0]).join(""),
        event_type: types[(mi + j) % types.length],
        repo_name: repos[(mi + j) % repos.length],
        timestamp: new Date(now - (j * 3 + mi * 2) * DAY).toISOString(),
      });
    }
  });
  return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

// ── Team Status Report ───────────────────────────────────

export function generateTeamStatusReport(): TeamStatusReportData {
  const members = buildMembers();
  const healthScores = buildHealthScores(members);
  const completions = buildCompletions();

  const completedCount = members.filter((m) => m.onboarding_status === "completed").length;
  const inProgressCount = members.filter((m) => m.onboarding_status === "in_progress").length;
  const notStartedCount = members.filter((m) => m.onboarding_status === "not_started").length;
  const avgHealth = Math.round(healthScores.reduce((a, b) => a + b.health_score, 0) / healthScores.length);

  const completedMembers = MEMBER_DATA.filter((m) => m.status === "completed");
  const avgDaysToComplete = completedMembers.length > 0
    ? Math.round(completedMembers.reduce((a) => a + 30, 0) / completedMembers.length)
    : 0;

  const totalPossible = members.length * STEPS.length;
  const totalCompleted = completions.length;
  const checklistPercent = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

  const highlights = [
    `${completedCount} of ${members.length} members have completed onboarding.`,
    `Average team health score is ${avgHealth}/100.`,
    `Carlos M. achieved the highest health score (95) and completed all 8 steps.`,
    `Average time to complete onboarding is ${avgDaysToComplete} days.`,
  ];

  const risks = [
    `Laura G. has not started onboarding after 5 days — follow up recommended.`,
    `Marco V. has been inactive for 12 days — may need support.`,
    `Sofia P. shows declining activity over the past week.`,
    `Overall checklist completion is at ${checklistPercent}% — 3 members below 50%.`,
  ];

  return {
    generated_at: new Date().toISOString(),
    org_name: "Kitsune Engineering",
    total_members: members.length,
    completed_count: completedCount,
    in_progress_count: inProgressCount,
    not_started_count: notStartedCount,
    avg_health_score: avgHealth,
    avg_days_to_complete: avgDaysToComplete,
    checklist_completion_percent: checklistPercent,
    members,
    healthScores,
    checklist: { steps: STEPS, completions },
    highlights,
    risks,
  };
}

// ── Member Onboarding Report ─────────────────────────────

export function generateMemberReport(memberName: string): MemberReportData {
  const members = buildMembers();
  const member = members.find((m) => m.name === memberName) ?? members[0];
  const healthScores = buildHealthScores(members);
  const healthScore = healthScores.find((h) => h.member_name === memberName) ?? healthScores[0];
  const completions = buildCompletions();
  const milestones = buildMilestones().filter((m) => m.member_name === memberName);
  const activity = buildActivityFeed().filter((e) => e.member_name === memberName);

  const memberCompletions = completions.filter((c) => c.member_name === memberName);
  const completedStepIds = new Set(memberCompletions.map((c) => c.step_id));
  const completedSteps = STEPS.filter((s) => completedStepIds.has(s.id));
  const pendingSteps = STEPS.filter((s) => !completedStepIds.has(s.id));

  const strengths: string[] = [];
  const recommendations: string[] = [];

  if (healthScore.activity_score >= 70) strengths.push("Consistently active — strong engagement with the platform.");
  if (healthScore.steps_score >= 60) strengths.push("Good progress on checklist completion.");
  if (completedSteps.some((s) => s.category === "code")) strengths.push("Already contributing code — ahead of schedule on code tasks.");

  if (pendingSteps.length > 0) recommendations.push(`Complete remaining ${pendingSteps.length} checklist steps, starting with "${pendingSteps[0].title}".`);
  if (healthScore.recency_score < 50) recommendations.push("Activity has dropped recently — consider scheduling a check-in.");
  if (!completedSteps.some((s) => s.category === "review")) recommendations.push("Hasn't completed any review tasks — encourage participation in code review workshop.");
  if (recommendations.length === 0) recommendations.push("Keep up the great work! Consider mentoring newer team members.");

  return {
    generated_at: new Date().toISOString(),
    member,
    healthScore,
    completedSteps,
    pendingSteps,
    milestones,
    recentActivity: activity.slice(0, 5),
    strengths,
    recommendations,
  };
}

// ── Setup Guides ─────────────────────────────────────────

export function generateSetupGuides(): SetupGuideData[] {
  return [
    {
      repo_name: "payments-api",
      language: "TypeScript",
      description: "Core payments processing service with Stripe integration",
      prerequisites: [
        "Node.js 20+ installed",
        "PostgreSQL 15+ running locally",
        "Stripe test API keys (ask your mentor)",
        "Docker (optional, for containerized development)",
      ],
      steps: [
        { order: 1, title: "Clone the repository", command: "git clone git@github.com:kitsune-eng/payments-api.git", description: "Clone the repo to your local machine." },
        { order: 2, title: "Install dependencies", command: "cd payments-api && npm install", description: "Install all Node.js dependencies." },
        { order: 3, title: "Set up environment variables", command: "cp .env.example .env.local", description: "Copy the example env file and fill in your Stripe test keys and database URL." },
        { order: 4, title: "Run database migrations", command: "npm run db:migrate", description: "Apply all pending database migrations to your local PostgreSQL." },
        { order: 5, title: "Seed test data", command: "npm run db:seed", description: "Populate the database with test data for development." },
        { order: 6, title: "Start the development server", command: "npm run dev", description: "Start the API server on http://localhost:4000." },
        { order: 7, title: "Run tests", command: "npm test", description: "Verify everything is working by running the test suite." },
      ],
      env_variables: [
        { name: "DATABASE_URL", description: "PostgreSQL connection string", example: "postgresql://user:pass@localhost:5432/payments" },
        { name: "STRIPE_SECRET_KEY", description: "Stripe secret API key (test mode)", example: "sk_test_..." },
        { name: "STRIPE_WEBHOOK_SECRET", description: "Stripe webhook signing secret", example: "whsec_..." },
        { name: "JWT_SECRET", description: "Secret for JWT token signing", example: "your-dev-secret-here" },
      ],
      useful_commands: [
        { command: "npm run dev", description: "Start development server with hot reload" },
        { command: "npm test", description: "Run test suite" },
        { command: "npm run lint", description: "Run ESLint" },
        { command: "npm run db:migrate", description: "Run database migrations" },
        { command: "npm run db:studio", description: "Open Drizzle Studio for database inspection" },
      ],
    },
    {
      repo_name: "frontend-app",
      language: "TypeScript",
      description: "Main customer-facing React application",
      prerequisites: [
        "Node.js 20+ installed",
        "payments-api running locally on port 4000",
        "GitHub OAuth app credentials (ask your mentor)",
      ],
      steps: [
        { order: 1, title: "Clone the repository", command: "git clone git@github.com:kitsune-eng/frontend-app.git", description: "Clone the frontend repo." },
        { order: 2, title: "Install dependencies", command: "cd frontend-app && npm install", description: "Install all dependencies." },
        { order: 3, title: "Set up environment variables", command: "cp .env.example .env.local", description: "Configure API URL and OAuth credentials." },
        { order: 4, title: "Start the development server", command: "npm run dev", description: "Start Next.js dev server on http://localhost:3000." },
        { order: 5, title: "Run tests", command: "npm test", description: "Run component and integration tests." },
      ],
      env_variables: [
        { name: "NEXT_PUBLIC_API_URL", description: "Backend API base URL", example: "http://localhost:4000" },
        { name: "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", description: "Clerk public key", example: "pk_test_..." },
        { name: "CLERK_SECRET_KEY", description: "Clerk secret key", example: "sk_test_..." },
      ],
      useful_commands: [
        { command: "npm run dev", description: "Start Next.js development server" },
        { command: "npm test", description: "Run tests" },
        { command: "npm run build", description: "Create production build" },
        { command: "npm run storybook", description: "Open Storybook for component development" },
      ],
    },
    {
      repo_name: "notification-svc",
      language: "Go",
      description: "Email, SMS, and push notification microservice",
      prerequisites: [
        "Go 1.22+ installed",
        "Redis running locally",
        "SendGrid API key (ask your mentor)",
      ],
      steps: [
        { order: 1, title: "Clone the repository", command: "git clone git@github.com:kitsune-eng/notification-svc.git", description: "Clone the notification service repo." },
        { order: 2, title: "Install dependencies", command: "cd notification-svc && go mod download", description: "Download Go module dependencies." },
        { order: 3, title: "Set up environment variables", command: "cp .env.example .env", description: "Configure Redis URL and SendGrid keys." },
        { order: 4, title: "Start Redis", command: "docker run -d -p 6379:6379 redis:7-alpine", description: "Start Redis using Docker (or use local installation)." },
        { order: 5, title: "Run the service", command: "go run cmd/server/main.go", description: "Start the notification service on http://localhost:5000." },
        { order: 6, title: "Run tests", command: "go test ./...", description: "Run the full test suite." },
      ],
      env_variables: [
        { name: "REDIS_URL", description: "Redis connection URL", example: "redis://localhost:6379" },
        { name: "SENDGRID_API_KEY", description: "SendGrid API key for emails", example: "SG...." },
        { name: "TWILIO_SID", description: "Twilio account SID for SMS", example: "AC..." },
        { name: "TWILIO_AUTH_TOKEN", description: "Twilio auth token", example: "your-token" },
      ],
      useful_commands: [
        { command: "go run cmd/server/main.go", description: "Start the server" },
        { command: "go test ./...", description: "Run all tests" },
        { command: "go vet ./...", description: "Run static analysis" },
        { command: "make proto", description: "Regenerate protobuf definitions" },
      ],
    },
  ];
}

// ── Weekly Summary ───────────────────────────────────────

export function generateWeeklySummary(): WeeklySummaryData {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(weekStart.getDate() - 7);
  const weekLabel = `${weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;

  return {
    week_label: weekLabel,
    member_name: "Diego L.",
    steps_completed_this_week: 1,
    total_actions_this_week: 8,
    repos_worked_on: ["payments-api", "frontend-app"],
    milestones_achieved: ["Completed first code review"],
    next_steps: [
      "Submit first pull request (required step)",
      "Pass code review workshop (optional)",
      "Set up monitoring dashboards (optional)",
    ],
    streak_days: 5,
  };
}

// ── All member names (for dropdowns) ─────────────────────

export function getAllMemberNames(): string[] {
  return MEMBER_DATA.map((m) => m.name);
}

// ── Checklist export data ────────────────────────────────

export function getChecklistExportData() {
  const members = buildMembers();
  const completions = buildCompletions();
  return { steps: STEPS, completions, members };
}
