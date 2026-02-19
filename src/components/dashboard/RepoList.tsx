"use client";

import { useState, useOptimistic, useTransition } from "react";
import { Star, GitFork } from "lucide-react";
import Switch from "@/components/ui/Switch";
import SyncButton from "@/components/ui/SyncButton";
import type { Project } from "@/types/database";

// Language dot colors
const langColors: Record<string, string> = {
  TypeScript: "bg-blue-500",
  JavaScript: "bg-yellow-400",
  Python: "bg-green-500",
  Rust: "bg-orange-600",
  Go: "bg-cyan-400",
  Java: "bg-red-500",
  Ruby: "bg-red-600",
  Swift: "bg-orange-500",
};

interface RepoListProps {
  initialProjects: Project[];
  onToggleFeatured: (projectId: string, featured: boolean) => Promise<void>;
  onSync: () => Promise<void>;
}

export default function RepoList({
  initialProjects,
  onToggleFeatured,
  onSync,
}: RepoListProps) {
  const [syncing, setSyncing] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Optimistic updates so the switch feels instant
  const [optimisticProjects, setOptimistic] = useOptimistic(
    initialProjects,
    (state: Project[], update: { id: string; is_featured: boolean }) =>
      state.map((p) =>
        p.id === update.id ? { ...p, is_featured: update.is_featured } : p
      )
  );

  async function handleToggle(projectId: string, newValue: boolean) {
    startTransition(async () => {
      setOptimistic({ id: projectId, is_featured: newValue });
      await onToggleFeatured(projectId, newValue);
    });
  }

  async function handleSync() {
    setSyncing(true);
    try {
      await onSync();
    } finally {
      setSyncing(false);
    }
  }

  const visibleCount = optimisticProjects.filter((p) => p.is_featured).length;

  return (
    <section className="rounded-xl border border-border bg-card p-6">
      {/* Section header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-mono text-xl font-semibold text-foreground">
            Repositories
          </h2>
          <p className="mt-1 text-sm text-muted">
            <span className="text-neon-blue">{visibleCount}</span> of{" "}
            {optimisticProjects.length} visible on your portfolio
          </p>
        </div>
        <SyncButton onClick={handleSync} loading={syncing} />
      </div>

      {/* Repo list */}
      {optimisticProjects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border py-12 text-center">
          <p className="text-muted">No repositories synced yet.</p>
          <p className="mt-1 text-sm text-muted">
            Click &quot;Sync GitHub&quot; to import your repos.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {optimisticProjects.map((project) => (
            <li
              key={project.id}
              className={`
                flex items-center gap-4 py-4 transition-opacity duration-200
                ${isPending ? "opacity-70" : ""}
              `}
            >
              {/* Switch */}
              <Switch
                id={`toggle-${project.id}`}
                checked={project.is_featured}
                onCheckedChange={(val) => handleToggle(project.id, val)}
              />

              {/* Repo info */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {/* Language dot */}
                  {project.language && (
                    <span
                      className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${
                        langColors[project.language] || "bg-gray-400"
                      }`}
                    />
                  )}
                  <span
                    className={`truncate font-mono text-sm font-medium transition-colors duration-200 ${
                      project.is_featured ? "text-neon-blue" : "text-foreground"
                    }`}
                  >
                    {project.name}
                  </span>
                </div>

                {project.description && (
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {project.description}
                  </p>
                )}

                {/* Tech tags */}
                {project.tech_stack.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {project.tech_stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.tech_stack.length > 4 && (
                      <span className="px-1 text-[10px] text-muted">
                        +{project.tech_stack.length - 4}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="flex shrink-0 items-center gap-3 text-xs text-muted">
                {project.stars_count > 0 && (
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3" />
                    {project.stars_count}
                  </span>
                )}
                {project.forks_count > 0 && (
                  <span className="flex items-center gap-1">
                    <GitFork className="h-3 w-3" />
                    {project.forks_count}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
