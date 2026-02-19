import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import DevChecklist from "@/components/dev/DevChecklist";
import PageHeader from "@/components/ui/PageHeader";
import { generateDevDashboardData, CURRENT_DEV_NAME } from "@/lib/dev-mock-data";

export default async function DevChecklistPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const data = generateDevDashboardData();

  return (
    <div className="space-y-8">
      <PageHeader titleKey="devChecklist.pageTitle" descriptionKey="devChecklist.pageDescription" />
      <DevChecklist
        steps={data.checklist.steps}
        initialCompletions={data.myCompletions}
        memberName={CURRENT_DEV_NAME}
      />
    </div>
  );
}
