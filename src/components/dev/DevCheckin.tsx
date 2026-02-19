"use client";

import { useState } from "react";
import { Send, Clock, AlertTriangle } from "lucide-react";
import { useTranslation } from "@/lib/language/useTranslation";
import type { CheckinEntry } from "@/types/database";

interface DevCheckinProps {
  previousCheckins: CheckinEntry[];
  memberName: string;
}

function formatRelativeTime(timestamp: string): string {
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const hours = Math.floor(diffMs / 3600000);
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

export default function DevCheckin({ previousCheckins, memberName }: DevCheckinProps) {
  const { t } = useTranslation();
  const [checkins, setCheckins] = useState<CheckinEntry[]>(previousCheckins);
  const [yesterday, setYesterday] = useState("");
  const [today, setToday] = useState("");
  const [blockers, setBlockers] = useState("");

  const todayStr = new Date().toDateString();
  const hasSubmittedToday = checkins.some(
    (c) => new Date(c.submitted_at).toDateString() === todayStr
  );

  function handleSubmit() {
    if (!yesterday.trim() || !today.trim()) return;
    const newCheckin: CheckinEntry = {
      id: `ci-${Date.now()}`,
      member_name: memberName,
      yesterday: yesterday.trim(),
      today: today.trim(),
      blockers: blockers.trim(),
      submitted_at: new Date().toISOString(),
    };
    setCheckins((prev) => [newCheckin, ...prev]);
    setYesterday("");
    setToday("");
    setBlockers("");
  }

  return (
    <div className="space-y-6">
      {/* Today's Check-in Form */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-mono text-sm font-semibold text-foreground">
            {hasSubmittedToday ? t("devCheckin.todaysCheckinSubmitted") : t("devCheckin.todaysCheckin")}
          </h3>
          {hasSubmittedToday && (
            <span className="rounded-full bg-green-500/10 px-2 py-0.5 font-mono text-[10px] text-green-400 border border-green-500/30">
              {t("common.done")}
            </span>
          )}
        </div>

        {!hasSubmittedToday && (
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block font-mono text-xs text-muted">
                {t("devCheckin.whatDidYesterday")}
              </label>
              <textarea
                value={yesterday}
                onChange={(e) => setYesterday(e.target.value)}
                placeholder={t("devCheckin.placeholderYesterday")}
                rows={2}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted focus:border-neon-blue/50 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-mono text-xs text-muted">
                {t("devCheckin.whatWillToday")}
              </label>
              <textarea
                value={today}
                onChange={(e) => setToday(e.target.value)}
                placeholder={t("devCheckin.placeholderToday")}
                rows={2}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted focus:border-neon-blue/50 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-mono text-xs text-muted">
                {t("devCheckin.anyBlockers")} <span className="text-muted">{t("devCheckin.blockersOptional")}</span>
              </label>
              <textarea
                value={blockers}
                onChange={(e) => setBlockers(e.target.value)}
                placeholder={t("devCheckin.placeholderBlockers")}
                rows={2}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted focus:border-neon-blue/50 focus:outline-none"
              />
            </div>
            <button
              onClick={handleSubmit}
              disabled={!yesterday.trim() || !today.trim()}
              className="flex items-center gap-2 rounded-lg bg-neon-blue/10 px-4 py-2 font-mono text-sm text-neon-blue transition-all hover:bg-neon-blue/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
              {t("devCheckin.submitCheckin")}
            </button>
          </div>
        )}
      </div>

      {/* Previous Check-ins */}
      {checkins.length > 0 && (
        <div>
          <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">
            {t("devCheckin.previousCheckins")}
          </h3>
          <div className="space-y-3">
            {checkins.map((ci) => (
              <div key={ci.id} className="rounded-xl border border-border bg-card p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono text-xs text-muted">
                    <Clock className="mr-1 inline-block h-3 w-3" />
                    {formatRelativeTime(ci.submitted_at)}
                  </span>
                  <span className="font-mono text-[10px] text-muted">
                    {new Date(ci.submitted_at).toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-muted">{t("devCheckin.yesterdayLabel")}</p>
                    <p className="mt-0.5 font-mono text-xs text-foreground">{ci.yesterday}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-muted">{t("devCheckin.todayLabel")}</p>
                    <p className="mt-0.5 font-mono text-xs text-foreground">{ci.today}</p>
                  </div>
                  {ci.blockers && (
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-neon-orange">
                        <AlertTriangle className="mr-0.5 inline-block h-2.5 w-2.5" />
                        {t("devCheckin.blockers")}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-foreground">{ci.blockers}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
