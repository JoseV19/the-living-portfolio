import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import DevFeedback from "@/components/dev/DevFeedback";
import PageHeader from "@/components/ui/PageHeader";
import { generateDevDashboardData } from "@/lib/dev-mock-data";

export default async function DevFeedbackPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const data = generateDevDashboardData();

  return (
    <div className="space-y-8">
      <PageHeader titleKey="devFeedback.pageTitle" descriptionKey="devFeedback.pageDescription" />
      <DevFeedback previousFeedback={data.feedback} />
    </div>
  );
}
