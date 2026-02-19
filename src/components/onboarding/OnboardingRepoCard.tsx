"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import type { OnboardingRepo, AnalysisStatus } from "@/types/onboarding";
import { removeRepoAction } from "@/app/dashboard/onboarding-actions";

const statusConfig: Record<
  AnalysisStatus,
  { label: string; color: string }
> = {
  pending: { label: "Pending", color: "bg-yellow-500/20 text-yellow-400" },
  analyzing: { label: "Analyzing...", color: "bg-blue-500/20 text-blue-400" },
  complete: { label: "Complete", color: "bg-emerald-500/20 text-emerald-400" },
  error: { label: "Error", color: "bg-red-500/20 text-red-400" },
};

const langColors: Record<string, string> = {
  TypeScript: "bg-blue-400",
  JavaScript: "bg-yellow-400",
  Python: "bg-green-400",
  Rust: "bg-orange-400",
  Go: "bg-cyan-400",
  Java: "bg-red-400",
  Ruby: "bg-red-500",
  PHP: "bg-purple-400",
};

export default function OnboardingRepoCard({
  repo,
  isAdmin,
}: {
  repo: OnboardingRepo;
  isAdmin: boolean;
}) {
  const status = statusConfig[repo.analysis_status];

  async function handleRemove() {
    if (!confirm(`Remove "${repo.full_name}" from onboarding?`)) return;
    await removeRepoAction(repo.id);
  }

  return (
    <div className="group rounded-xl border border-border bg-card p-5 transition-all hover:border-neon-blue/30">
      <div className="flex items-start justify-between">
        <Link
          href={`/dashboard/onboarding/repos/${repo.id}`}
          className="flex-1"
        >
          <div className="flex items-center gap-2">
            {repo.language && (
              <span
                className={`h-3 w-3 rounded-full ${
                  langColors[repo.language] ?? "bg-gray-400"
                }`}
              />
            )}
            <h3 className="font-mono text-sm font-semibold text-foreground group-hover:text-neon-blue transition-colors">
              {repo.full_name}
            </h3>
          </div>
          {repo.description && (
            <p className="mt-1.5 text-xs text-muted line-clamp-2">
              {repo.description}
            </p>
          )}
        </Link>
        {isAdmin && (
          <button
            onClick={handleRemove}
            className="ml-2 rounded-lg p-1.5 text-muted opacity-0 transition-all hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100"
            title="Remove repo"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span
          className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${status.color}`}
        >
          {status.label}
        </span>
        {repo.language && (
          <span className="text-[10px] text-muted">{repo.language}</span>
        )}
      </div>
    </div>
  );
}
