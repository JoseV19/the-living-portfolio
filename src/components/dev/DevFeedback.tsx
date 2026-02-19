"use client";

import { useState } from "react";
import { Star, Send } from "lucide-react";
import type { DevFeedbackEntry, FeedbackCategory } from "@/types/database";
import { useTranslation } from "@/lib/language/useTranslation";

interface DevFeedbackProps {
  previousFeedback: DevFeedbackEntry[];
}

const CATEGORY_COLORS: Record<string, string> = {
  documentation: "bg-green-500/10 text-green-400 border-green-500/30",
  setup_process: "bg-neon-blue/10 text-neon-blue border-neon-blue/30",
  team_support: "bg-violet-500/10 text-violet-400 border-violet-500/30",
  tools: "bg-neon-orange/10 text-neon-orange border-neon-orange/30",
  overall: "bg-neon-blue/10 text-neon-blue border-neon-blue/30",
};

export default function DevFeedback({ previousFeedback }: DevFeedbackProps) {
  const { t } = useTranslation();

  const CATEGORIES: { id: FeedbackCategory; label: string }[] = [
    { id: "documentation", label: t("devFeedback.documentation") },
    { id: "setup_process", label: t("devFeedback.setupProcess") },
    { id: "team_support", label: t("devFeedback.teamSupport") },
    { id: "tools", label: t("devFeedback.tools") },
    { id: "overall", label: t("devFeedback.overall") },
  ];

  const [entries, setEntries] = useState<DevFeedbackEntry[]>(previousFeedback);
  const [category, setCategory] = useState<FeedbackCategory>("overall");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");

  function handleSubmit() {
    if (rating === 0) return;
    const newEntry: DevFeedbackEntry = {
      id: `fb-${Date.now()}`,
      category,
      rating,
      comment,
      submitted_at: new Date().toISOString(),
    };
    setEntries((prev) => [newEntry, ...prev]);
    setRating(0);
    setHoverRating(0);
    setComment("");
  }

  return (
    <div className="space-y-8">
      {/* New Feedback Form */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="font-mono text-sm font-semibold text-foreground">{t("devFeedback.submitFeedback")}</h3>
        <p className="mt-1 font-mono text-xs text-muted">
          {t("devFeedback.feedbackDescription")}
        </p>

        {/* Category selector */}
        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`rounded-full border px-3 py-1 font-mono text-xs transition-all ${
                category === cat.id
                  ? "border-neon-blue/50 bg-neon-blue/10 text-neon-blue"
                  : "border-border text-muted hover:border-neon-blue/30 hover:text-foreground"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Star rating */}
        <div className="mt-4">
          <p className="mb-2 font-mono text-xs text-muted">{t("devFeedback.rating")}</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  className={`h-6 w-6 transition-colors ${
                    star <= (hoverRating || rating)
                      ? "fill-neon-orange text-neon-orange"
                      : "text-border"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Comment */}
        <div className="mt-4">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t("devFeedback.commentPlaceholder")}
            rows={3}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted focus:border-neon-blue/50 focus:outline-none"
          />
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={rating === 0}
          className="mt-3 flex items-center gap-2 rounded-lg bg-neon-blue/10 px-4 py-2 font-mono text-sm text-neon-blue transition-all hover:bg-neon-blue/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
          {t("devFeedback.submit")}
        </button>
      </div>

      {/* Previous Feedback */}
      {entries.length > 0 && (
        <div>
          <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">
            {t("devFeedback.previousFeedback")}
          </h3>
          <div className="space-y-3">
            {entries.map((entry) => {
              const catCls = CATEGORY_COLORS[entry.category] ?? CATEGORY_COLORS.overall;
              const date = new Date(entry.submitted_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              });

              return (
                <div key={entry.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] capitalize ${catCls}`}>
                        {entry.category.replace("_", " ")}
                      </span>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3 w-3 ${
                              s <= entry.rating
                                ? "fill-neon-orange text-neon-orange"
                                : "text-border"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-muted">{date}</span>
                  </div>
                  {entry.comment && (
                    <p className="mt-2 font-mono text-xs text-muted">{entry.comment}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
