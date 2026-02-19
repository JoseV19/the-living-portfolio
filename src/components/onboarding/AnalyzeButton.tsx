"use client";

import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { triggerAnalysisAction } from "@/app/dashboard/onboarding-actions";
import { useRouter } from "next/navigation";

export default function AnalyzeButton({
  repoId,
  alreadyAnalyzedToday,
}: {
  repoId: string;
  alreadyAnalyzedToday: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleAnalyze() {
    setLoading(true);
    setError(null);
    try {
      const result = await triggerAnalysisAction(repoId);
      if (!result.success) {
        setError(result.error ?? "Analysis failed");
      } else {
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <button
        disabled
        className="inline-flex items-center gap-2 rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-4 py-2 font-mono text-sm text-neon-blue opacity-70"
      >
        <Loader2 className="h-4 w-4 animate-spin" />
        Analyzing...
      </button>
    );
  }

  return (
    <div>
      <button
        onClick={handleAnalyze}
        disabled={alreadyAnalyzedToday}
        title={
          alreadyAnalyzedToday
            ? "Already analyzed today. Try again tomorrow."
            : "Analyze repo with AI"
        }
        className="inline-flex items-center gap-2 rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-4 py-2 font-mono text-sm text-neon-blue transition-all hover:border-neon-blue/60 hover:bg-neon-blue/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Sparkles className="h-4 w-4" />
        {alreadyAnalyzedToday ? "Already analyzed today" : "Analyze"}
      </button>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  );
}
