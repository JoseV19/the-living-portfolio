"use client";

function Shimmer({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-lg bg-border/30 ${className}`} />;
}

export default function DevDashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Banner skeleton */}
      <div className="rounded-xl border border-border bg-card p-5">
        <Shimmer className="h-4 w-48" />
        <Shimmer className="mt-2 h-6 w-80" />
        <Shimmer className="mt-4 h-2 w-full" />
      </div>

      {/* Stat cards skeleton */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-4">
            <Shimmer className="h-3 w-20" />
            <Shimmer className="mt-3 h-7 w-16" />
          </div>
        ))}
      </div>

      {/* Quick links skeleton */}
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-5">
            <Shimmer className="h-6 w-6" />
            <Shimmer className="mt-3 h-4 w-24" />
            <Shimmer className="mt-2 h-3 w-40" />
          </div>
        ))}
      </div>
    </div>
  );
}
