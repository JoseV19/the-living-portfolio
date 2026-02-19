import { generatePullRequests, generateReviewsGiven } from "@/lib/dev-mock-data";
import DevPRTracker from "@/components/dev/DevPRTracker";
import PageHeader from "@/components/ui/PageHeader";

export default function DevPRsPage() {
  const pullRequests = generatePullRequests();
  const reviewsGiven = generateReviewsGiven();

  return (
    <div className="space-y-6">
      <PageHeader titleKey="devPRTracker.pageTitle" descriptionKey="devPRTracker.pageDescription" />
      <DevPRTracker pullRequests={pullRequests} reviewsGiven={reviewsGiven} />
    </div>
  );
}
