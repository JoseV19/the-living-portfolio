import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";

export default function AnalyticsLoading() {
  return (
    <div className="space-y-8">
      <div>
        <div className="h-9 w-32 animate-pulse rounded-lg bg-border/30" />
        <div className="mt-2 h-4 w-64 animate-pulse rounded bg-border/30" />
      </div>
      <DashboardSkeleton />
    </div>
  );
}
