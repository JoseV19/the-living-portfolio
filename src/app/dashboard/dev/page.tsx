import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import DevDashboard from "@/components/dev/DevDashboard";
import PageHeader from "@/components/ui/PageHeader";
import { generateDevDashboardData } from "@/lib/dev-mock-data";

export default async function DevDashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const data = generateDevDashboardData();

  return (
    <div className="space-y-8">
      <PageHeader titleKey="devDashboard.pageTitle" descriptionKey="devDashboard.pageDescription" />
      <DevDashboard
        member={data.member}
        healthScore={data.healthScore}
        checklist={data.checklist}
        myCompletions={data.myCompletions}
      />
    </div>
  );
}
