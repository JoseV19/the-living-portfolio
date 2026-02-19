"use client";

import { useState, useMemo, useOptimistic, useTransition } from "react";
import { Search, Star, GitFork, ExternalLink } from "lucide-react";
import Switch from "@/components/ui/Switch";
import SyncButton from "@/components/ui/SyncButton";
import type { Project } from "@/types/database";

// Language dot colors (same map as RepoList)
const langColors: Record<string, string> = {
  TypeScript: "bg-blue-500",
  JavaScript: "bg-yellow-400",
  Python: "bg-green-500",
  Rust: "bg-orange-600",
  Go: "bg-cyan-400",
  Java: "bg-red-500",
  Ruby: "bg-red-600",
  Swift: "bg-orange-500",
  Shell: "bg-emerald-500",
  Lua: "bg-indigo-400",
};

type SortOption = "stars" | "name" | "updated";

interface ProjectsManagerProps {
  initialProjects: Project[];
  onToggleFeatured: (projectId: string, featured: boolean) => Promise<void>;
  onSync: () => Promise<void>;
}

/** Return a human-readable relative time string. */
function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const seconds = Math.floor((now - then) / 1000);

  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function ProjectsManager({
  initialProjects,
  onToggleFeatured,
  onSync,
}: ProjectsManagerProps) {
  const [search, setSearch] = useState("");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [sort, setSort] = useState<SortOption>("stars");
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

  // Extract unique languages for the filter dropdown
  const languages = useMemo(() => {
    const set = new Set<string>();
    optimisticProjects.forEach((p) => {
      if (p.language) set.add(p.language);
    });
    return Array.from(set).sort();
  }, [optimisticProjects]);

  // Derive the latest sync time from projects
  const lastSyncTime = useMemo(() => {
    if (optimisticProjects.length === 0) return null;
    return optimisticProjects.reduce((latest, p) => {
      return p.last_sync > latest ? p.last_sync : latest;
    }, optimisticProjects[0].last_sync);
  }, [optimisticProjects]);

  // Filter and sort
  const filteredProjects = useMemo(() => {
    let result = optimisticProjects;

    // Search by name or description
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    // Language filter
    if (languageFilter !== "all") {
      result = result.filter((p) => p.language === languageFilter);
    }

    // Sort
    result = [...result].sort((a, b) => {
      switch (sort) {
        case "stars":
          return b.stars_count - a.stars_count;
        case "name":
          return a.name.localeCompare(b.name);
        case "updated":
          return (
            new Date(b.updated_at).getTime() -
            new Date(a.updated_at).getTime()
          );
        default:
          return 0;
      }
    });

    return result;
  }, [optimisticProjects, search, languageFilter, sort]);

  const featuredProjects = filteredProjects.filter((p) => p.is_featured);
  const allProjects = filteredProjects.filter((p) => !p.is_featured);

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

  return (
    <div className="space-y-6">
      {/* ── Toolbar ──────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Search + Filters */}
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search input */}
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-4 py-2.5 pl-10 font-mono text-sm text-foreground placeholder-muted focus:border-neon-blue/50 focus:outline-none focus:ring-2 focus:ring-neon-blue/20"
            />
          </div>

          {/* Language filter */}
          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2.5 font-mono text-sm text-foreground focus:border-neon-blue/50 focus:outline-none"
          >
            <option value="all">All Languages</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          {/* Sort dropdown */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="rounded-lg border border-border bg-background px-3 py-2.5 font-mono text-sm text-foreground focus:border-neon-blue/50 focus:outline-none"
          >
            <option value="stars">Stars (desc)</option>
            <option value="name">Name (A-Z)</option>
            <option value="updated">Last Updated</option>
          </select>
        </div>
      </div>

      {/* ── Sync status bar ─────────────────────────────── */}
      <div className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3">
        <p className="text-sm text-muted">
          {lastSyncTime ? (
            <>
              Last synced{" "}
              <span className="font-medium text-foreground">
                {timeAgo(lastSyncTime)}
              </span>
            </>
          ) : (
            "Never synced"
          )}
        </p>
        <SyncButton onClick={handleSync} loading={syncing} />
      </div>

      {/* ── Featured section ────────────────────────────── */}
      {featuredProjects.length > 0 && (
        <section>
          <h2 className="mb-4 font-mono text-lg font-semibold text-foreground">
            Featured ({featuredProjects.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                isPending={isPending}
                onToggle={handleToggle}
              />
            ))}
          </div>
        </section>
      )}

      {/* ── All Repositories section ────────────────────── */}
      <section>
        <h2 className="mb-4 font-mono text-lg font-semibold text-foreground">
          All Repositories ({allProjects.length})
        </h2>
        {allProjects.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border py-12 text-center">
            <p className="text-muted">
              {search || languageFilter !== "all"
                ? "No repositories match your filters."
                : "All repositories are featured."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {allProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                isPending={isPending}
                onToggle={handleToggle}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// ── Project Card ────────────────────────────────────────────

interface ProjectCardProps {
  project: Project;
  isPending: boolean;
  onToggle: (projectId: string, newValue: boolean) => void;
}

function ProjectCard({ project, isPending, onToggle }: ProjectCardProps) {
  return (
    <div
      className={`
        rounded-xl border border-border bg-card p-5 transition-all hover:border-neon-blue/20
        ${isPending ? "opacity-70" : ""}
      `}
    >
      {/* Top row: switch + name + external link */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Switch
            id={`toggle-${project.id}`}
            checked={project.is_featured}
            onCheckedChange={(val) => onToggle(project.id, val)}
          />
          <div className="flex items-center gap-2 min-w-0">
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
        </div>

        {project.repo_url && (
          <a
            href={project.repo_url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 text-muted transition-colors hover:text-neon-blue"
            aria-label={`Open ${project.name} on GitHub`}
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        )}
      </div>

      {/* Description */}
      {project.description && (
        <p className="mt-2 line-clamp-2 text-xs text-muted">
          {project.description}
        </p>
      )}

      {/* Tech stack tags */}
      {project.tech_stack.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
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

      {/* Bottom row: stats + sync time */}
      <div className="mt-3 flex items-center justify-between text-xs text-muted">
        <div className="flex items-center gap-3">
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
        <span className="text-[10px]">
          Synced {timeAgo(project.last_sync)}
        </span>
      </div>
    </div>
  );
}
