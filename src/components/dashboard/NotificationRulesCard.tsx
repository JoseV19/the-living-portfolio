"use client";

import { Bell, UserX, XCircle, Clock, UserPlus, FileWarning } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Switch from "@/components/ui/Switch";
import type { NotificationRule } from "@/types/database";

interface NotificationRulesCardProps {
  rules: NotificationRule[];
  onToggle: (ruleId: string, enabled: boolean) => void;
}

const RULE_ICONS: Record<string, LucideIcon> = {
  UserX,
  XCircle,
  Clock,
  UserPlus,
  FileWarning,
};

export default function NotificationRulesCard({ rules, onToggle }: NotificationRulesCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-4 flex items-center gap-2 font-mono text-lg font-semibold text-foreground">
        <Bell className="h-5 w-5 text-neon-blue" />
        Notification Rules
      </h3>

      {rules.length === 0 ? (
        <div className="flex h-32 items-center justify-center text-muted">
          No notification rules configured.
        </div>
      ) : (
        <div className="divide-y divide-border">
          {rules.map((rule) => {
            const Icon = RULE_ICONS[rule.icon_name] ?? Bell;

            return (
              <div key={rule.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`rounded-lg p-2 ${
                      rule.enabled ? "bg-neon-blue/10 text-neon-blue" : "bg-border/50 text-muted"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-mono text-sm text-foreground">{rule.title}</p>
                    <p className="font-mono text-xs text-muted">{rule.description}</p>
                  </div>
                </div>
                <Switch
                  checked={rule.enabled}
                  onCheckedChange={(checked) => onToggle(rule.id, checked)}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
