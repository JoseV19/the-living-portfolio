"use client";

import { useState } from "react";
import {
  ChevronRight,
  ThumbsUp,
  Send,
  MessageCircle,
  CheckCircle,
  Clock,
} from "lucide-react";
import { useTranslation } from "@/lib/language/useTranslation";
import type { FAQItem, DevQuestion } from "@/types/database";

interface DevFAQProps {
  faqItems: FAQItem[];
  initialQuestions: DevQuestion[];
}

const CATEGORY_COLORS: Record<string, string> = {
  setup: "bg-neon-blue/10 text-neon-blue border-neon-blue/30",
  process: "bg-green-500/10 text-green-400 border-green-500/30",
  tools: "bg-neon-orange/10 text-neon-orange border-neon-orange/30",
  team: "bg-violet-500/10 text-violet-400 border-violet-500/30",
  general: "bg-border/50 text-muted border-border",
};

export default function DevFAQ({ faqItems, initialQuestions }: DevFAQProps) {
  const { t } = useTranslation();
  const CATEGORY_LABELS: Record<string, string> = {
    setup: t("devFAQ.categorySetup"),
    process: t("devFAQ.categoryProcess"),
    tools: t("devFAQ.categoryTools"),
    team: t("devFAQ.categoryTeam"),
    general: t("devFAQ.categoryGeneral"),
  };
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [helpfulIds, setHelpfulIds] = useState<Set<string>>(new Set());
  const [questions, setQuestions] = useState<DevQuestion[]>(initialQuestions);
  const [newQuestion, setNewQuestion] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = Array.from(new Set(faqItems.map((f) => f.category)));
  const filteredFAQ = selectedCategory
    ? faqItems.filter((f) => f.category === selectedCategory)
    : faqItems;

  function markHelpful(id: string) {
    setHelpfulIds((prev) => { const next = new Set(Array.from(prev)); next.add(id); return next; });
  }

  function handleAsk() {
    if (!newQuestion.trim()) return;
    const q: DevQuestion = {
      id: `dq-${Date.now()}`,
      question: newQuestion.trim(),
      asked_at: new Date().toISOString(),
      answered: false,
      answer: null,
      answered_by: null,
    };
    setQuestions((prev) => [q, ...prev]);
    setNewQuestion("");
  }

  return (
    <div className="space-y-8">
      {/* Category filters */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`rounded-full border px-3 py-1 font-mono text-xs transition-all ${
            !selectedCategory
              ? "border-neon-blue/50 bg-neon-blue/10 text-neon-blue"
              : "border-border text-muted hover:border-neon-blue/30"
          }`}
        >
          {t("common.all")}
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
            className={`rounded-full border px-3 py-1 font-mono text-xs transition-all ${
              selectedCategory === cat
                ? "border-neon-blue/50 bg-neon-blue/10 text-neon-blue"
                : "border-border text-muted hover:border-neon-blue/30"
            }`}
          >
            {CATEGORY_LABELS[cat] ?? cat}
          </button>
        ))}
      </div>

      {/* FAQ Accordion */}
      <div className="space-y-2">
        {filteredFAQ.map((item) => {
          const isExpanded = expandedId === item.id;
          const isMarkedHelpful = helpfulIds.has(item.id);
          const catCls = CATEGORY_COLORS[item.category] ?? CATEGORY_COLORS.general;

          return (
            <div key={item.id} className="rounded-xl border border-border bg-card overflow-hidden">
              <button
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                className="flex w-full items-center gap-3 p-4 text-left"
              >
                <ChevronRight
                  className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                    isExpanded ? "rotate-90" : ""
                  }`}
                />
                <span className="flex-1 font-mono text-sm text-foreground">{item.question}</span>
                <span className={`shrink-0 inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] ${catCls}`}>
                  {CATEGORY_LABELS[item.category]}
                </span>
              </button>
              {isExpanded && (
                <div className="border-t border-border px-4 pb-4 pt-3">
                  <p className="whitespace-pre-wrap font-mono text-xs text-muted leading-relaxed">
                    {item.answer}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      onClick={() => markHelpful(item.id)}
                      disabled={isMarkedHelpful}
                      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition-all ${
                        isMarkedHelpful
                          ? "bg-green-500/10 text-green-400"
                          : "border border-border text-muted hover:border-green-500/30 hover:text-green-400"
                      }`}
                    >
                      <ThumbsUp className="h-3 w-3" />
                      {isMarkedHelpful ? t("devFAQ.thanks") : `${t("devFAQ.helpful")} (${item.helpful_count})`}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Ask a Question */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="font-mono text-sm font-semibold text-foreground">
          <MessageCircle className="mr-2 inline-block h-4 w-4" />
          {t("devFAQ.askQuestion")}
        </h3>
        <p className="mt-1 font-mono text-xs text-muted">
          {t("devFAQ.askDescription")}
        </p>
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder={t("devFAQ.typePlaceholder")}
            onKeyDown={(e) => e.key === "Enter" && handleAsk()}
            className="flex-1 rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted focus:border-neon-blue/50 focus:outline-none"
          />
          <button
            onClick={handleAsk}
            disabled={!newQuestion.trim()}
            className="flex items-center gap-2 rounded-lg bg-neon-blue/10 px-4 py-2 font-mono text-sm text-neon-blue transition-all hover:bg-neon-blue/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* My Questions */}
      {questions.length > 0 && (
        <div>
          <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">
            {t("devFAQ.yourQuestions")}
          </h3>
          <div className="space-y-3">
            {questions.map((q) => (
              <div key={q.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start gap-2">
                  {q.answered ? (
                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />
                  ) : (
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-neon-orange" />
                  )}
                  <div className="flex-1">
                    <p className="font-mono text-sm text-foreground">{q.question}</p>
                    {q.answered && q.answer && (
                      <div className="mt-2 rounded-lg border border-green-500/20 bg-green-500/5 p-3">
                        <p className="font-mono text-xs text-foreground">{q.answer}</p>
                        <p className="mt-1 font-mono text-[10px] text-muted">
                          {t("devFAQ.answeredBy")} {q.answered_by}
                        </p>
                      </div>
                    )}
                    {!q.answered && (
                      <p className="mt-1 font-mono text-[10px] text-neon-orange">
                        {t("devFAQ.waitingForAnswer")}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
