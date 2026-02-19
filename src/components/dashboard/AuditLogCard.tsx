"use client";

import {
  Shield,
  UserPlus,
  UserX,
  GitBranch,
  Scan,
  Settings,
  ClipboardCheck,
  Pencil,
  Trash2,
} from "lucide-react";
import type { AuditLogEntry, AuditActionType } from "@/types/database";

interface AuditLogCardProps {
  entries: AuditLogEntry[];
}

const ACTION_CONFIG: Record<
  AuditActionType,
  { icon: typeof Shield; verb: string }
> = {
  invited_member: { icon: UserPlus, verb: "invited" },
  removed_member: { icon: UserX, verb: "removed" },
  assigned_repo: { icon: GitBranch, verb: "assigned" },
  analyzed_repo: { icon: Scan, verb: "analyzed" },
  changed_settings: { icon: Settings, verb: "changed" },
  created_checklist_step: { icon: ClipboardCheck, verb: "created step" },
  edited_checklist_step: { icon: Pencil, verb: "edited step" },
  deleted_checklist_step: { icon: Trash2, verb: "deleted step" },
};

function formatRelativeTime(timestamp: string): string {
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function AuditLogCard({ entries }: AuditLogCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-4 flex items-center gap-2 font-mono text-lg font-semibold text-foreground">
        <Shield className="h-5 w-5 text-neon-blue" />
        Audit Log
      </h3>

      {entries.length === 0 ? (
        <div className="flex h-48 items-center justify-center text-muted">
          <p className="font-mono text-sm">No audit entries yet.</p>
        </div>
      ) : (
        <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
          {entries.map((entry) => {
            const config = ACTION_CONFIG[entry.action];
            const Icon = config.icon;

            return (
              <div key={entry.id} className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neon-blue/10">
                  <Icon className="h-4 w-4 text-neon-blue" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm leading-snug">
                    <span className="font-medium text-foreground">
                      {entry.actor_name}
                    </span>
                    <span className="text-muted"> {config.verb} </span>
                    <span className="text-neon-blue">{entry.target}</span>
                  </p>
                  <p className="font-mono text-xs text-muted">
                    {formatRelativeTime(entry.timestamp)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
