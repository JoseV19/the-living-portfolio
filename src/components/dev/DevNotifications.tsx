"use client";

import { useState } from "react";
import {
  GitBranch,
  ClipboardCheck,
  Trophy,
  MessageSquare,
  CheckCheck,
} from "lucide-react";
import type { DevNotification } from "@/types/database";
import { useTranslation } from "@/lib/language/useTranslation";

interface DevNotificationsProps {
  notifications: DevNotification[];
}

const ICON_MAP: Record<string, { icon: typeof GitBranch; color: string }> = {
  repo_assigned: { icon: GitBranch, color: "text-neon-blue" },
  checklist_reminder: { icon: ClipboardCheck, color: "text-neon-orange" },
  milestone_achieved: { icon: Trophy, color: "text-green-400" },
  message_from_lead: { icon: MessageSquare, color: "text-violet-400" },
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

export default function DevNotifications({ notifications }: DevNotificationsProps) {
  const { t } = useTranslation();
  const [items, setItems] = useState(notifications);

  const unreadCount = items.filter((n) => !n.read).length;

  function markAsRead(id: string) {
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }

  function markAllAsRead() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="font-mono text-sm text-muted">
          {unreadCount > 0 ? (
            <>
              <span className="font-bold text-neon-orange">{unreadCount}</span> {t("devNotifications.unread")}
            </>
          ) : (
            t("devNotifications.allCaughtUp")
          )}
        </p>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 font-mono text-xs text-muted transition-all hover:border-neon-blue/30 hover:text-foreground"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            {t("devNotifications.markAllAsRead")}
          </button>
        )}
      </div>

      {/* Notification list */}
      <div className="space-y-2">
        {items.map((notification) => {
          const iconInfo = ICON_MAP[notification.type] ?? ICON_MAP.message_from_lead;
          const Icon = iconInfo.icon;

          return (
            <button
              key={notification.id}
              onClick={() => markAsRead(notification.id)}
              className={`w-full rounded-xl border p-4 text-left transition-all ${
                notification.read
                  ? "border-border bg-card opacity-60"
                  : "border-neon-blue/30 bg-neon-blue/5 hover:bg-neon-blue/10"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 shrink-0 ${iconInfo.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`font-mono text-sm font-medium ${notification.read ? "text-muted" : "text-foreground"}`}>
                      {notification.title}
                    </p>
                    <span className="shrink-0 font-mono text-[10px] text-muted">
                      {formatRelativeTime(notification.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-muted">
                    {notification.description}
                  </p>
                </div>
                {!notification.read && (
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-neon-blue" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
