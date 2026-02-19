import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import DevTeamDirectory from "@/components/dev/DevTeamDirectory";
import PageHeader from "@/components/ui/PageHeader";
import { generateDevDashboardData, CURRENT_DEV_NAME } from "@/lib/dev-mock-data";

export default async function DevTeamPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const data = generateDevDashboardData();

  return (
    <div className="space-y-8">
      <PageHeader titleKey="devTeam.pageTitle" descriptionKey="devTeam.pageDescription" />
      <DevTeamDirectory
        members={data.teamDirectory}
        currentMemberName={CURRENT_DEV_NAME}
      />
    </div>
  );
}
