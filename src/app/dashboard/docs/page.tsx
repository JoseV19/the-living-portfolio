import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import DocsHub from "@/components/dashboard/DocsHub";
import PageHeader from "@/components/ui/PageHeader";
import {
  generateTeamStatusReport,
  generateMemberReport,
  getAllMemberNames,
  getChecklistExportData,
} from "@/lib/report-data";

export default async function DocsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const teamReport = generateTeamStatusReport();
  const memberNames = getAllMemberNames();
  const memberReports: Record<string, ReturnType<typeof generateMemberReport>> = {};
  for (const name of memberNames) {
    memberReports[name] = generateMemberReport(name);
  }
  const checklistExport = getChecklistExportData();

  return (
    <div className="space-y-8">
      <PageHeader titleKey="adminDocs.pageTitle" descriptionKey="adminDocs.pageDescription" />
      <DocsHub
        teamReport={teamReport}
        memberNames={memberNames}
        memberReports={memberReports}
        checklistExport={checklistExport}
      />
    </div>
  );
}
