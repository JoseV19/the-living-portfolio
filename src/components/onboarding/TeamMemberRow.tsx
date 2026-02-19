"use client";

import { useState } from "react";
import Image from "next/image";
import { Shield, User, Settings2, Trash2 } from "lucide-react";
import type { OrgMember } from "@/types/onboarding";
import { removeMemberAction } from "@/app/dashboard/onboarding-actions";
import RepoAccessModal from "./RepoAccessModal";

export default function TeamMemberRow({
  member,
  orgRepoIds,
}: {
  member: OrgMember;
  orgRepoIds: { id: string; name: string }[];
}) {
  const [showAccess, setShowAccess] = useState(false);
  const [removing, setRemoving] = useState(false);

  async function handleRemove() {
    if (!confirm(`Remove ${member.github_username} from the team?`)) return;
    setRemoving(true);
    try {
      await removeMemberAction(member.id);
    } catch (err) {
      console.error("Failed to remove member:", err);
    } finally {
      setRemoving(false);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-3">
          <Image
            src={`https://github.com/${member.github_username}.png?size=40`}
            alt={member.github_username}
            width={40}
            height={40}
            className="h-10 w-10 rounded-full border border-border"
            unoptimized
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-medium text-foreground">
                {member.github_username}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  member.role === "admin"
                    ? "bg-amber-500/20 text-amber-400"
                    : "bg-neon-blue/10 text-neon-blue"
                }`}
              >
                {member.role === "admin" ? (
                  <Shield className="h-2.5 w-2.5" />
                ) : (
                  <User className="h-2.5 w-2.5" />
                )}
                {member.role}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  member.status === "active"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-yellow-500/20 text-yellow-400"
                }`}
              >
                {member.status}
              </span>
            </div>
            {member.email && (
              <p className="text-xs text-muted">{member.email}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowAccess(true)}
            className="rounded-lg p-2 text-muted transition-colors hover:bg-neon-blue/10 hover:text-neon-blue"
            title="Manage repo access"
          >
            <Settings2 className="h-4 w-4" />
          </button>
          <button
            onClick={handleRemove}
            disabled={removing}
            className="rounded-lg p-2 text-muted transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
            title="Remove member"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showAccess && (
        <RepoAccessModal
          member={member}
          orgRepos={orgRepoIds}
          onClose={() => setShowAccess(false)}
        />
      )}
    </>
  );
}
