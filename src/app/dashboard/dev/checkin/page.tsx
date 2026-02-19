import { generateCheckins, CURRENT_DEV_NAME } from "@/lib/dev-mock-data";
import DevCheckin from "@/components/dev/DevCheckin";
import PageHeader from "@/components/ui/PageHeader";

export default function DevCheckinPage() {
  const checkins = generateCheckins();

  return (
    <div className="space-y-6">
      <PageHeader titleKey="devCheckin.pageTitle" descriptionKey="devCheckin.pageDescription" />
      <DevCheckin previousCheckins={checkins} memberName={CURRENT_DEV_NAME} />
    </div>
  );
}
