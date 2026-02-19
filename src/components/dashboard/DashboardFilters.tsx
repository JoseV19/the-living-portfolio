"use client";

import { ChevronDown } from "lucide-react";
import type { TeamMember, RepoHealth } from "@/types/database";

interface DashboardFiltersProps {
  repos: RepoHealth[];
  members: TeamMember[];
  selectedRepo: string | null;
  selectedMember: string | null;
  onRepoChange: (repo: string | null) => void;
  onMemberChange: (member: string | null) => void;
}

export default function DashboardFilters({
  repos,
  members,
  selectedRepo,
  selectedMember,
  onRepoChange,
  onMemberChange,
}: DashboardFiltersProps) {
  return (
    <div className="flex items-center gap-3">
      {/* Repo filter */}
      <div className="relative">
        <select
          value={selectedRepo ?? ""}
          onChange={(e) => onRepoChange(e.target.value || null)}
          className="appearance-none rounded-lg border border-border bg-card py-1.5 pl-3 pr-8 font-mono text-sm text-foreground transition-all hover:border-neon-blue/30 focus:border-neon-blue/50 focus:outline-none"
        >
          <option value="">All Repos</option>
          {repos.map((r) => (
            <option key={r.repo_name} value={r.repo_name}>
              {r.repo_name}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      </div>

      {/* Member filter */}
      <div className="relative">
        <select
          value={selectedMember ?? ""}
          onChange={(e) => onMemberChange(e.target.value || null)}
          className="appearance-none rounded-lg border border-border bg-card py-1.5 pl-3 pr-8 font-mono text-sm text-foreground transition-all hover:border-neon-blue/30 focus:border-neon-blue/50 focus:outline-none"
        >
          <option value="">All Members</option>
          {members.map((m) => (
            <option key={m.id} value={m.name}>
              {m.name}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      </div>
    </div>
  );
}
