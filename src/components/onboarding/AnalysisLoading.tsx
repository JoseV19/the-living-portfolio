"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const steps = [
  "Fetching README...",
  "Reading file tree...",
  "Reading commits...",
  "Analyzing dependencies...",
  "Analyzing with AI...",
];

export default function AnalysisLoading() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % steps.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <Loader2 className="mb-4 h-8 w-8 animate-spin text-neon-blue" />
      <div className="space-y-3">
        {steps.map((label, i) => (
          <div
            key={label}
            className={`flex items-center gap-3 transition-opacity duration-300 ${
              i <= step ? "opacity-100" : "opacity-30"
            }`}
          >
            <div
              className={`h-2 w-2 rounded-full ${
                i < step
                  ? "bg-emerald-400"
                  : i === step
                    ? "animate-pulse bg-neon-blue"
                    : "bg-border"
              }`}
            />
            <span className="font-mono text-sm text-muted">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
