"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "How does the AI analysis work?",
    a: "Kitsune reads your repo's file tree, README, package manifests, and key source files via the GitHub API. Our AI model identifies modules, environment variables, setup steps, and architecture patterns — then generates structured onboarding documentation.",
  },
  {
    q: "Do you store our source code?",
    a: "No. We read file metadata and select files through the GitHub API during analysis. Your full source code is never cloned or stored on our servers.",
  },
  {
    q: "Can I use this with private repos?",
    a: "Yes. Kitsune works with both public and private repositories. We use GitHub OAuth with granular repo permissions — you control exactly which repos we can access.",
  },
  {
    q: "How does seat-based pricing work?",
    a: "You pay per team member who needs access to onboarding docs. Admins who manage repos and invite members count as seats. The free tier includes 1 seat with up to 3 repos.",
  },
  {
    q: "Can the AI re-analyze repos when code changes?",
    a: "Yes. You can trigger a re-analysis anytime, or set up automatic re-analysis on push via GitHub webhooks. On the Team plan, re-analysis is unlimited.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="mx-auto max-w-3xl px-6 py-24">
      <p className="mb-3 text-center font-mono text-xs uppercase tracking-widest text-neon-blue">
        FAQ
      </p>
      <h2 className="mb-14 text-center text-3xl font-bold text-foreground sm:text-4xl">
        Common questions
      </h2>

      <div className="space-y-3">
        {faqs.map((faq, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-neon-blue/20"
          >
            <button
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
              className="flex w-full items-center justify-between px-6 py-4 text-left"
            >
              <span className="font-mono text-sm font-medium text-foreground">
                {faq.q}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${
                  openIndex === i ? "rotate-180" : ""
                }`}
              />
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ${
                openIndex === i ? "max-h-40 pb-4" : "max-h-0"
              }`}
            >
              <p className="px-6 text-sm leading-relaxed text-muted">
                {faq.a}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
