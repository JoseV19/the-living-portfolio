"use client";

import { useState } from "react";
import { X, FolderGit2 } from "lucide-react";
import type { OrgMember } from "@/types/onboarding";
import {
  assignRepoToMemberAction,
  unassignRepoFromMemberAction,
} from "@/app/dashboard/onboarding-actions";

export default function RepoAccessModal({
  member,
  orgRepos,
  onClose,
}: {
  member: OrgMember;
  orgRepos: { id: string; name: string }[];
  onClose: () => void;
}) {
  const [assignedSet, setAssignedSet] = useState<Set<string>>(
    new Set(member.assigned_repos)
  );
  const [loading, setLoading] = useState<string | null>(null);

  async function toggleRepo(repoId: string) {
    setLoading(repoId);
    try {
      if (assignedSet.has(repoId)) {
        await unassignRepoFromMemberAction(member.id, repoId);
        setAssignedSet((prev) => {
          const next = new Set(prev);
          next.delete(repoId);
          return next;
        });
      } else {
        await assignRepoToMemberAction(member.id, repoId);
        setAssignedSet((prev) => new Set(prev).add(repoId));
      }
    } catch (err) {
      console.error("Failed to toggle repo access:", err);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-border bg-background p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-mono text-lg font-bold text-foreground">
            Repo Access — {member.github_username}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-card hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2">
          {orgRepos.map((repo) => {
            const isAssigned = assignedSet.has(repo.id);
            const isLoading = loading === repo.id;
            return (
              <button
                key={repo.id}
                onClick={() => toggleRepo(repo.id)}
                disabled={isLoading}
                className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-all ${
                  isAssigned
                    ? "border-neon-blue/40 bg-neon-blue/5"
                    : "border-border bg-card hover:border-border/80"
                } disabled:opacity-50`}
              >
                <FolderGit2
                  className={`h-4 w-4 ${
                    isAssigned ? "text-neon-blue" : "text-muted"
                  }`}
                />
                <span
                  className={`font-mono text-sm ${
                    isAssigned ? "text-neon-blue" : "text-foreground"
                  }`}
                >
                  {repo.name}
                </span>
                <div className="ml-auto">
                  <div
                    className={`h-4 w-4 rounded border transition-colors ${
                      isAssigned
                        ? "border-neon-blue bg-neon-blue"
                        : "border-border"
                    }`}
                  >
                    {isAssigned && (
                      <svg
                        viewBox="0 0 16 16"
                        fill="white"
                        className="h-4 w-4"
                      >
                        <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" />
                      </svg>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
          {orgRepos.length === 0 && (
            <p className="py-4 text-center text-sm text-muted">
              No repos added to the organization yet.
            </p>
          )}
        </div>

        <button
          onClick={onClose}
          className="mt-4 w-full rounded-lg border border-border bg-card px-4 py-2 font-mono text-sm text-foreground transition-all hover:bg-card/80"
        >
          Done
        </button>
      </div>
    </div>
  );
}
