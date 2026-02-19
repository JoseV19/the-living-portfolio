"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import type { OnboardingRepo } from "@/types/onboarding";
import OnboardingRepoCard from "./OnboardingRepoCard";

export default function OrgReposList({
  repos,
  isAdmin,
  orgName,
}: {
  repos: OnboardingRepo[];
  isAdmin: boolean;
  orgName: string;
}) {
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-mono text-2xl font-bold text-foreground">
            {orgName}
          </h1>
          <p className="mt-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-neon-blue/10 px-2.5 py-0.5 text-xs font-medium text-neon-blue">
              {repos.length} repo{repos.length !== 1 ? "s" : ""}
            </span>
          </p>
        </div>
        {isAdmin && (
          <Link
            href="/dashboard/onboarding/repos/add"
            className="inline-flex items-center gap-2 rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-4 py-2 font-mono text-sm text-neon-blue transition-all hover:border-neon-blue/60 hover:bg-neon-blue/20"
          >
            <Plus className="h-4 w-4" />
            Add Repo
          </Link>
        )}
      </div>

      {repos.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-border p-12 text-center">
          <p className="text-sm text-muted">
            {isAdmin
              ? "No repos added yet. Add your first repository to get started."
              : "No repos have been assigned to you yet."}
          </p>
          {isAdmin && (
            <Link
              href="/dashboard/onboarding/repos/add"
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-4 py-2 font-mono text-sm text-neon-blue transition-all hover:border-neon-blue/60 hover:bg-neon-blue/20"
            >
              <Plus className="h-4 w-4" />
              Add Repo
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {repos.map((repo) => (
            <OnboardingRepoCard
              key={repo.id}
              repo={repo}
              isAdmin={isAdmin}
            />
          ))}
        </div>
      )}
    </div>
  );
}
