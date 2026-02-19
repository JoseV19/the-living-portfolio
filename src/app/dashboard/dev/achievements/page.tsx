import { generateAchievements } from "@/lib/dev-mock-data";
import DevAchievements from "@/components/dev/DevAchievements";
import PageHeader from "@/components/ui/PageHeader";

export default function DevAchievementsPage() {
  const achievements = generateAchievements();

  return (
    <div className="space-y-6">
      <PageHeader titleKey="devAchievements.pageTitle" descriptionKey="devAchievements.pageDescription" />
      <DevAchievements achievements={achievements} />
    </div>
  );
}
