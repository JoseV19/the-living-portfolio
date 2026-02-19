import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ChecklistBuilder from "@/components/onboarding/ChecklistBuilder";
import type {
  ChecklistStep,
  MemberStepCompletion,
  TeamMember,
  OnboardingStatus,
} from "@/types/database";

const DAY = 86400000;
const MEMBERS_DATA = ["Carlos M.", "Ana R.", "Diego L.", "Sofia P.", "Marco V.", "Laura G."];

function generatePageData() {
  const steps: ChecklistStep[] = [
    { id: "step-0", title: "Set up local development environment", description: "Clone repos, install dependencies, configure IDE", category: "setup", required: true, order: 1, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
    { id: "step-1", title: "Configure SSH keys and access tokens", description: "Set up GitHub SSH keys and personal access tokens", category: "setup", required: true, order: 2, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
    { id: "step-2", title: "Read architecture overview document", description: "Review the system architecture and key design decisions", category: "docs", required: true, order: 3, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
    { id: "step-3", title: "Review API documentation", description: "Familiarize with API endpoints, auth flow, and data models", category: "docs", required: true, order: 4, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
    { id: "step-4", title: "Complete first code review", description: "Review and approve at least one pull request", category: "code", required: true, order: 5, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
    { id: "step-5", title: "Submit first pull request", description: "Make a small contribution and get it merged", category: "code", required: true, order: 6, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
    { id: "step-6", title: "Pass code review workshop", description: "Complete the internal code review best practices workshop", category: "review", required: false, order: 7, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
    { id: "step-7", title: "Set up monitoring dashboards", description: "Configure personal monitoring dashboards for assigned services", category: "setup", required: false, order: 8, created_at: new Date(Date.now() - 60 * DAY).toISOString() },
  ];

  const completions: MemberStepCompletion[] = [];
  const memberCompletionCounts = [8, 7, 5, 3, 1, 0];
  MEMBERS_DATA.forEach((member, mi) => {
    const count = memberCompletionCounts[mi];
    for (let si = 0; si < count && si < steps.length; si++) {
      completions.push({
        step_id: steps[si].id,
        member_name: member,
        completed_at: new Date(Date.now() - (60 - si * 5 - mi * 8) * DAY).toISOString(),
      });
    }
  });

  const now = Date.now();
  const memberData: Array<{ name: string; status: OnboardingStatus; joinedDaysAgo: number; firstActionDelay: number | null; lastActiveDaysAgo: number; totalActions: number }> = [
    { name: "Carlos M.", status: "completed", joinedDaysAgo: 85, firstActionDelay: 1, lastActiveDaysAgo: 0, totalActions: 87 },
    { name: "Ana R.", status: "completed", joinedDaysAgo: 72, firstActionDelay: 2, lastActiveDaysAgo: 1, totalActions: 64 },
    { name: "Diego L.", status: "in_progress", joinedDaysAgo: 55, firstActionDelay: 1, lastActiveDaysAgo: 2, totalActions: 42 },
    { name: "Sofia P.", status: "in_progress", joinedDaysAgo: 40, firstActionDelay: 3, lastActiveDaysAgo: 10, totalActions: 28 },
    { name: "Marco V.", status: "in_progress", joinedDaysAgo: 30, firstActionDelay: 2, lastActiveDaysAgo: 12, totalActions: 15 },
    { name: "Laura G.", status: "not_started", joinedDaysAgo: 5, firstActionDelay: null, lastActiveDaysAgo: 5, totalActions: 0 },
  ];

  const members: TeamMember[] = memberData.map((m, i) => ({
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

  return { steps, completions, members };
}

export default async function ChecklistPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { steps, completions, members } = generatePageData();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-mono text-3xl font-bold text-foreground">
          Onboarding Checklist
        </h1>
        <p className="mt-1 text-sm text-muted">
          Define the steps your team needs to complete during onboarding.
        </p>
      </div>
      <ChecklistBuilder steps={steps} completions={completions} members={members} />
    </div>
  );
}
