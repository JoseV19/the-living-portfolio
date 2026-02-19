import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import DevNotifications from "@/components/dev/DevNotifications";
import PageHeader from "@/components/ui/PageHeader";
import { generateDevDashboardData } from "@/lib/dev-mock-data";

export default async function DevNotificationsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const data = generateDevDashboardData();

  return (
    <div className="space-y-8">
      <PageHeader titleKey="devNotifications.pageTitle" descriptionKey="devNotifications.pageDescription" />
      <DevNotifications notifications={data.notifications} />
    </div>
  );
}
