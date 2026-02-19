"use client";

import { useState } from "react";
import Image from "next/image";
import { Search, X, UserPlus } from "lucide-react";
import { addMemberAction } from "@/app/dashboard/onboarding-actions";

interface GitHubUser {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
  bio: string | null;
}

export default function GitHubUserSearch({
  onClose,
  hasSeats,
}: {
  onClose: () => void;
  hasSeats: boolean;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GitHubUser[]>([]);
  const [searching, setSearching] = useState(false);
  const [invitingId, setInvitingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch() {
    if (!query.trim()) return;
    setSearching(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/github-search?q=${encodeURIComponent(query.trim())}`
      );
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setResults(data.users ?? []);
    } catch {
      setError("Failed to search GitHub users");
    } finally {
      setSearching(false);
    }
  }

  async function handleInvite(user: GitHubUser) {
    if (!hasSeats) {
      setError("No seats available. Purchase a seat first.");
      return;
    }
    setInvitingId(user.id);
    setError(null);
    try {
      await addMemberAction(user.login, null, "member");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to invite");
    } finally {
      setInvitingId(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-border bg-background p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-mono text-lg font-bold text-foreground">
            Invite Member
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-card hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search GitHub username..."
              className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-4 font-mono text-sm text-foreground placeholder-muted transition-all focus:border-neon-blue/50 focus:outline-none focus:ring-2 focus:ring-neon-blue/20"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={searching || !query.trim()}
            className="rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-4 py-2 font-mono text-sm text-neon-blue transition-all hover:border-neon-blue/60 hover:bg-neon-blue/20 disabled:opacity-50"
          >
            {searching ? "..." : "Search"}
          </button>
        </div>

        {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

        <div className="mt-4 max-h-80 space-y-2 overflow-y-auto">
          {results.map((user) => (
            <div
              key={user.id}
              className="flex items-center justify-between rounded-lg border border-border bg-card p-3"
            >
              <div className="flex items-center gap-3">
                <Image
                  src={user.avatar_url}
                  alt={user.login}
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-full border border-border"
                  unoptimized
                />
                <div>
                  <p className="font-mono text-sm font-medium text-foreground">
                    {user.login}
                  </p>
                  {user.bio && (
                    <p className="text-[10px] text-muted line-clamp-1">
                      {user.bio}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleInvite(user)}
                disabled={invitingId === user.id || !hasSeats}
                className="flex items-center gap-1.5 rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-3 py-1.5 text-xs font-medium text-neon-blue transition-all hover:border-neon-blue/60 hover:bg-neon-blue/20 disabled:opacity-50"
              >
                <UserPlus className="h-3.5 w-3.5" />
                {invitingId === user.id ? "..." : "Invite"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
