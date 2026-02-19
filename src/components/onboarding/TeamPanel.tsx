"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import type { OrgMember, Organization } from "@/types/onboarding";
import TeamMemberRow from "./TeamMemberRow";
import GitHubUserSearch from "./GitHubUserSearch";
import SeatPurchaseBanner from "./SeatPurchaseBanner";

export default function TeamPanel({
  org,
  members,
  orgRepos,
}: {
  org: Organization;
  members: OrgMember[];
  orgRepos: { id: string; name: string }[];
}) {
  const [showSearch, setShowSearch] = useState(false);
  const seatsUsed = org.seats_used;
  const seatsPurchased = org.seats_purchased;
  const hasSeats = seatsUsed < seatsPurchased;
  const pct =
    seatsPurchased > 0
      ? Math.min(100, Math.round((seatsUsed / seatsPurchased) * 100))
      : 0;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-mono text-2xl font-bold text-foreground">Team</h1>
        <button
          onClick={() => setShowSearch(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-4 py-2 font-mono text-sm text-neon-blue transition-all hover:border-neon-blue/60 hover:bg-neon-blue/20"
        >
          <UserPlus className="h-4 w-4" />
          Invite Member
        </button>
      </div>

      {/* Seats meter */}
      <div className="mb-6 rounded-xl border border-border bg-card p-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm text-muted">Seats</span>
          <span className="font-mono text-sm text-foreground">
            {seatsUsed} of {seatsPurchased} used
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-neon-blue transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* No seats banner */}
      {!hasSeats && seatsUsed > 0 && (
        <div className="mb-6">
          <SeatPurchaseBanner />
        </div>
      )}
      {seatsPurchased === 0 && (
        <div className="mb-6">
          <SeatPurchaseBanner />
        </div>
      )}

      {/* Members list */}
      <div className="space-y-3">
        {members.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-border p-8 text-center">
            <p className="text-sm text-muted">
              No team members yet. Invite your first member.
            </p>
          </div>
        ) : (
          members.map((member) => (
            <TeamMemberRow
              key={member.id}
              member={member}
              orgRepoIds={orgRepos}
            />
          ))
        )}
      </div>

      {showSearch && (
        <GitHubUserSearch
          onClose={() => setShowSearch(false)}
          hasSeats={hasSeats}
        />
      )}
    </div>
  );
}
