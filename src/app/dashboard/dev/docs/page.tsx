import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import DevDocsHub from "@/components/dev/DevDocsHub";
import PageHeader from "@/components/ui/PageHeader";
import { generateDevDashboardData } from "@/lib/dev-mock-data";
import { generateSetupGuides, generateWeeklySummary, generateMemberReport } from "@/lib/report-data";

export default async function DevDocsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const devData = generateDevDashboardData();
  const setupGuides = generateSetupGuides();
  const weeklySummary = generateWeeklySummary();
  const memberReport = generateMemberReport(devData.member.name);

  return (
    <div className="space-y-8">
      <PageHeader titleKey="devDocs.pageTitle" descriptionKey="devDocs.pageDescription" />
      <DevDocsHub
        member={devData.member}
        healthScore={devData.healthScore}
        completedSteps={memberReport.completedSteps}
        pendingSteps={memberReport.pendingSteps}
        milestones={devData.milestones}
        setupGuides={setupGuides}
        weeklySummary={weeklySummary}
      />
    </div>
  );
}
