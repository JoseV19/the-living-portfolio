import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import DevRepos from "@/components/dev/DevRepos";
import PageHeader from "@/components/ui/PageHeader";
import { generateDevDashboardData } from "@/lib/dev-mock-data";

export default async function DevReposPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const data = generateDevDashboardData();

  return (
    <div className="space-y-8">
      <PageHeader titleKey="devRepos.pageTitle" descriptionKey="devRepos.pageDescription" />
      <DevRepos repos={data.assignedRepos} />
    </div>
  );
}
