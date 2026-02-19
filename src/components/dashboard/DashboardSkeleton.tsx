"use client";

function Shimmer({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-border/30 ${className ?? ""}`} />;
}

function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={`rounded-xl border border-border bg-card p-6 ${className ?? ""}`}>
      <Shimmer className="mb-4 h-6 w-40" />
      <Shimmer className="mb-3 h-4 w-full" />
      <Shimmer className="mb-3 h-4 w-3/4" />
      <Shimmer className="h-4 w-1/2" />
    </div>
  );
}

export default function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Row 1: Filters + Date Range */}
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          <Shimmer className="h-9 w-32" />
          <Shimmer className="h-9 w-32" />
        </div>
        <div className="flex gap-3">
          <Shimmer className="h-9 w-48" />
          <Shimmer className="h-9 w-28" />
        </div>
      </div>

      {/* Row 2: Stat cards */}
      <div>
        <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-4">
              <Shimmer className="mb-2 h-3 w-20" />
              <Shimmer className="mb-1 h-8 w-16" />
              <Shimmer className="h-3 w-12" />
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-border bg-card p-6">
          <Shimmer className="h-64 w-full" />
        </div>
      </div>

      {/* Row 3-4: 2-col grids */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SkeletonCard />
        <SkeletonCard />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <SkeletonCard />
        <SkeletonCard />
      </div>

      {/* Row 5: Heatmap */}
      <div className="rounded-xl border border-border bg-card p-6">
        <Shimmer className="mb-4 h-6 w-40" />
        <Shimmer className="h-28 w-full" />
      </div>

      {/* Row 6-8: 2-col grids */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SkeletonCard />
        <SkeletonCard />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <SkeletonCard />
        <SkeletonCard />
      </div>

      {/* Row 9-10: full width */}
      <SkeletonCard />
      <SkeletonCard />
    </div>
  );
}
