"use client";

import { useState } from "react";
import {
  GitPullRequest,
  GitMerge,
  XCircle,
  Eye,
  Plus,
  Minus,
  CheckCircle,
  Clock,
} from "lucide-react";
import type { DevPullRequest, DevReviewGiven } from "@/types/database";
import { useTranslation } from "@/lib/language/useTranslation";

interface DevPRTrackerProps {
  pullRequests: DevPullRequest[];
  reviewsGiven: DevReviewGiven[];
}

const STATUS_ICONS: Record<string, { icon: typeof GitPullRequest; color: string }> = {
  open: { icon: GitPullRequest, color: "text-green-400" },
  merged: { icon: GitMerge, color: "text-violet-400" },
  closed: { icon: XCircle, color: "text-red-400" },
};

function formatRelative(timestamp: string): string {
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const hours = Math.floor(diffMs / 3600000);
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  return `${days}d ago`;
}

export default function DevPRTracker({ pullRequests, reviewsGiven }: DevPRTrackerProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"my_prs" | "reviews">("my_prs");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const STATUS_CONFIG: Record<string, { icon: typeof GitPullRequest; color: string; label: string }> = {
    open: { ...STATUS_ICONS.open, label: t("devPRTracker.open") },
    merged: { ...STATUS_ICONS.merged, label: t("devPRTracker.merged") },
    closed: { ...STATUS_ICONS.closed, label: t("devPRTracker.closed") },
  };

  const filteredPRs = statusFilter
    ? pullRequests.filter((pr) => pr.status === statusFilter)
    : pullRequests;

  const openCount = pullRequests.filter((pr) => pr.status === "open").length;
  const mergedCount = pullRequests.filter((pr) => pr.status === "merged").length;
  const totalAdditions = pullRequests.reduce((a, pr) => a + pr.additions, 0);
  const totalDeletions = pullRequests.reduce((a, pr) => a + pr.deletions, 0);

  const tabs = [
    { key: "my_prs" as const, label: `${t("devPRTracker.myPRs")} (${pullRequests.length})` },
    { key: "reviews" as const, label: `${t("devPRTracker.reviewsGiven")} (${reviewsGiven.length})` },
  ];

  return (
    <div className="space-y-6">
      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("devPRTracker.openPRs")}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-green-400">{openCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("devPRTracker.merged")}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-violet-400">{mergedCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("devPRTracker.linesAdded")}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-green-400">+{totalAdditions}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">{t("devPRTracker.linesRemoved")}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-red-400">-{totalDeletions}</p>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 rounded-lg border border-border bg-card p-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 rounded-md px-4 py-2 font-mono text-sm transition-all ${
              activeTab === tab.key
                ? "bg-neon-blue/10 text-neon-blue"
                : "text-muted hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* My PRs */}
      {activeTab === "my_prs" && (
        <div className="space-y-4">
          {/* Status filter */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setStatusFilter(null)}
              className={`rounded-full border px-3 py-1 font-mono text-xs transition-all ${
                !statusFilter
                  ? "border-neon-blue/50 bg-neon-blue/10 text-neon-blue"
                  : "border-border text-muted hover:border-neon-blue/30"
              }`}
            >
              {t("common.all")}
            </button>
            {(["open", "merged", "closed"] as const).map((status) => {
              const cfg = STATUS_CONFIG[status];
              return (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status === statusFilter ? null : status)}
                  className={`rounded-full border px-3 py-1 font-mono text-xs transition-all ${
                    statusFilter === status
                      ? "border-neon-blue/50 bg-neon-blue/10 text-neon-blue"
                      : "border-border text-muted hover:border-neon-blue/30"
                  }`}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>

          {/* PR list */}
          <div className="space-y-3">
            {filteredPRs.map((pr) => {
              const cfg = STATUS_CONFIG[pr.status];
              const Icon = cfg.icon;
              return (
                <div key={pr.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-start gap-3">
                    <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${cfg.color}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-mono text-sm font-semibold text-foreground">
                          {pr.title}
                        </p>
                        <span className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                          pr.status === "open"
                            ? "border-green-500/30 bg-green-500/10 text-green-400"
                            : pr.status === "merged"
                              ? "border-violet-500/30 bg-violet-500/10 text-violet-400"
                              : "border-red-500/30 bg-red-500/10 text-red-400"
                        }`}>
                          {cfg.label}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-xs text-muted">{pr.repo_name}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <span className="flex items-center gap-1 font-mono text-[10px] text-green-400">
                          <Plus className="h-3 w-3" />
                          {pr.additions}
                        </span>
                        <span className="flex items-center gap-1 font-mono text-[10px] text-red-400">
                          <Minus className="h-3 w-3" />
                          {pr.deletions}
                        </span>
                        <span className="flex items-center gap-1 font-mono text-[10px] text-muted">
                          <Eye className="h-3 w-3" />
                          {pr.review_count} {pr.review_count !== 1 ? t("devPRTracker.reviews") : t("devPRTracker.review")}
                        </span>
                        <span className="font-mono text-[10px] text-muted">
                          {formatRelative(pr.created_at)}
                        </span>
                        {pr.merged_at && (
                          <span className="font-mono text-[10px] text-violet-400">
                            merged {formatRelative(pr.merged_at)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Reviews Given */}
      {activeTab === "reviews" && (
        <div className="space-y-3">
          {reviewsGiven.length === 0 ? (
            <p className="py-8 text-center font-mono text-sm text-muted">
              {t("devPRTracker.noReviews")}
            </p>
          ) : (
            reviewsGiven.map((review) => (
              <div key={review.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start gap-3">
                  {review.approved ? (
                    <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-green-400" />
                  ) : (
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-neon-orange" />
                  )}
                  <div className="flex-1">
                    <p className="font-mono text-sm font-semibold text-foreground">
                      {review.pr_title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      <span className="font-mono text-xs text-muted">{review.repo_name}</span>
                      <span className="font-mono text-xs text-muted">by {review.author_name}</span>
                      <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                        review.approved
                          ? "border-green-500/30 bg-green-500/10 text-green-400"
                          : "border-neon-orange/30 bg-neon-orange/10 text-neon-orange"
                      }`}>
                        {review.approved ? t("devPRTracker.approved") : t("devPRTracker.changesRequested")}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[10px] text-muted">
                      {formatRelative(review.reviewed_at)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
