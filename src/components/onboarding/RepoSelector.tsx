"use client";

import { useState, useMemo } from "react";
import { Search, Plus, Check } from "lucide-react";
import { addRepoAction } from "@/app/dashboard/onboarding-actions";

interface RepoOption {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  topics: string[];
  default_branch: string;
  owner: { login: string };
}

export default function RepoSelector({
  availableRepos,
  existingRepoIds,
}: {
  availableRepos: RepoOption[];
  existingRepoIds: string[];
}) {
  const [search, setSearch] = useState("");
  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedIds, setAddedIds] = useState<Set<string>>(
    new Set(existingRepoIds)
  );

  const filtered = useMemo(() => {
    if (!search.trim()) return availableRepos;
    const q = search.toLowerCase();
    return availableRepos.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.full_name.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q)
    );
  }, [availableRepos, search]);

  async function handleAdd(repo: RepoOption) {
    setAddingId(repo.id);
    try {
      await addRepoAction({
        github_repo_id: repo.id,
        owner: repo.owner.login,
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description,
        html_url: repo.html_url,
        language: repo.language,
        topics: repo.topics ?? [],
        default_branch: repo.default_branch ?? "main",
      });
      setAddedIds((prev) => new Set(prev).add(`repo-${repo.id}`));
    } catch (err) {
      console.error("Failed to add repo:", err);
    } finally {
      setAddingId(null);
    }
  }

  return (
    <div>
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search repositories..."
          className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-4 font-mono text-sm text-foreground placeholder-muted transition-all focus:border-neon-blue/50 focus:outline-none focus:ring-2 focus:ring-neon-blue/20"
        />
      </div>

      <div className="space-y-2">
        {filtered.map((repo) => {
          const isAdded = addedIds.has(`repo-${repo.id}`);
          const isAdding = addingId === repo.id;
          return (
            <div
              key={repo.id}
              className="flex items-center justify-between rounded-xl border border-border bg-card p-4 transition-all hover:border-neon-blue/20"
            >
              <div className="flex-1">
                <p className="font-mono text-sm font-medium text-foreground">
                  {repo.full_name}
                </p>
                {repo.description && (
                  <p className="mt-0.5 text-xs text-muted line-clamp-1">
                    {repo.description}
                  </p>
                )}
                <div className="mt-1 flex items-center gap-2">
                  {repo.language && (
                    <span className="text-[10px] text-muted">
                      {repo.language}
                    </span>
                  )}
                </div>
              </div>
              {isAdded ? (
                <span className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400">
                  <Check className="h-3.5 w-3.5" />
                  Added
                </span>
              ) : (
                <button
                  onClick={() => handleAdd(repo)}
                  disabled={isAdding}
                  className="flex items-center gap-1.5 rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-3 py-1.5 text-xs font-medium text-neon-blue transition-all hover:border-neon-blue/60 hover:bg-neon-blue/20 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {isAdding ? "Adding..." : "Add"}
                </button>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-muted">
            No repositories found.
          </p>
        )}
      </div>
    </div>
  );
}
