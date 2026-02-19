import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import DevTimeline from "@/components/dev/DevTimeline";
import PageHeader from "@/components/ui/PageHeader";
import { generateDevDashboardData } from "@/lib/dev-mock-data";

export default async function DevTimelinePage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const data = generateDevDashboardData();

  return (
    <div className="space-y-8">
      <PageHeader titleKey="devTimeline.pageTitle" descriptionKey="devTimeline.pageDescription" />
      <DevTimeline milestones={data.milestones} />
    </div>
  );
}
