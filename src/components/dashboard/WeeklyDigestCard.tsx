"use client";

import { useState } from "react";
import { Calendar, ArrowUp, ArrowDown, Clipboard, Check } from "lucide-react";
import type { WeeklyDigest } from "@/types/database";

interface WeeklyDigestCardProps {
  digest: WeeklyDigest;
}

function formatDate(dateStr: string) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function calcDelta(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

interface DigestStat {
  label: string;
  value: number;
  delta: number;
  invertDelta?: boolean;
}

export default function WeeklyDigestCard({ digest }: WeeklyDigestCardProps) {
  const [copied, setCopied] = useState(false);

  const stats: DigestStat[] = [
    {
      label: "Members Onboarded",
      value: digest.new_members_onboarded,
      delta: calcDelta(digest.new_members_onboarded, digest.prev_new_members_onboarded),
    },
    {
      label: "Repos Analyzed",
      value: digest.repos_analyzed,
      delta: calcDelta(digest.repos_analyzed, digest.prev_repos_analyzed),
    },
    {
      label: "Stale Members",
      value: digest.stale_members,
      delta: calcDelta(digest.stale_members, digest.prev_stale_members),
      invertDelta: true,
    },
    {
      label: "Total Actions",
      value: digest.total_actions,
      delta: calcDelta(digest.total_actions, digest.prev_total_actions),
    },
  ];

  function handleCopy() {
    const summary = [
      `Weekly Digest - ${formatDate(digest.week_start)} - ${formatDate(digest.week_end)}`,
      "================================",
      ...stats.map(
        (s) =>
          `${s.label}: ${s.value.toLocaleString()} (${s.delta >= 0 ? "+" : ""}${s.delta}% vs prev week)`
      ),
    ].join("\n");

    navigator.clipboard.writeText(summary).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-1 flex items-center gap-2 font-mono text-lg font-semibold text-foreground">
        <Calendar className="h-5 w-5 text-neon-blue" />
        Weekly Digest
      </h3>
      <p className="mb-4 font-mono text-xs text-muted">
        Week of {formatDate(digest.week_start)} – {formatDate(digest.week_end)}
      </p>

      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat) => {
          const isPositive = stat.invertDelta ? stat.delta < 0 : stat.delta > 0;
          const isNegative = stat.invertDelta ? stat.delta > 0 : stat.delta < 0;

          return (
            <div key={stat.label} className="rounded-lg border border-border bg-background/50 p-3">
              <p className="font-mono text-xs text-muted">{stat.label}</p>
              <p className="font-mono text-lg font-bold text-neon-blue">
                {stat.value.toLocaleString()}
              </p>
              {stat.delta !== 0 && (
                <p
                  className={`flex items-center gap-1 font-mono text-xs ${
                    isPositive ? "text-neon-blue" : isNegative ? "text-neon-orange" : "text-muted"
                  }`}
                >
                  {stat.delta > 0 ? (
                    <ArrowUp className="h-3 w-3" />
                  ) : (
                    <ArrowDown className="h-3 w-3" />
                  )}
                  {stat.delta > 0 ? "+" : ""}
                  {stat.delta}%
                </p>
              )}
            </div>
          );
        })}
      </div>

      <button
        onClick={handleCopy}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-background/50 px-4 py-2 font-mono text-sm text-muted transition-all hover:border-neon-blue/30 hover:text-neon-blue"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4" />
            Copied!
          </>
        ) : (
          <>
            <Clipboard className="h-4 w-4" />
            Copy Summary
          </>
        )}
      </button>
    </div>
  );
}
