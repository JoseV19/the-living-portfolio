"use client";

import { useState, useEffect, useRef } from "react";

const LINES = [
  { text: "$ kitsune analyze acme-corp/payments-api", type: "command" as const, delay: 0 },
  { text: "  Connecting to GitHub...", type: "info" as const, delay: 800 },
  { text: "  Cloning file tree (342 files)", type: "info" as const, delay: 1600 },
  { text: "  Detected: TypeScript + Next.js + Prisma", type: "success" as const, delay: 2200 },
  { text: "  Running AI analysis...", type: "info" as const, delay: 2800 },
  { text: "  ├── README.md parsed", type: "repo" as const, delay: 3400 },
  { text: "  ├── package.json dependencies mapped", type: "repo" as const, delay: 3700 },
  { text: "  ├── 12 key modules identified", type: "repo" as const, delay: 4000 },
  { text: "  ├── 8 env variables documented", type: "repo" as const, delay: 4300 },
  { text: "  └── Setup guide generated", type: "repo" as const, delay: 4600 },
  { text: "", type: "blank" as const, delay: 4900 },
  { text: "  Generating onboarding docs...", type: "info" as const, delay: 5100 },
  { text: "  ✓ Architecture overview ready", type: "done" as const, delay: 5600 },
  { text: "  ✓ Setup instructions generated", type: "done" as const, delay: 6000 },
  { text: "  ✓ Key commands documented", type: "done" as const, delay: 6400 },
  { text: "", type: "blank" as const, delay: 6800 },
  { text: "  Ready in 12.4s — assigned to 3 team members", type: "time" as const, delay: 7000 },
];

const colorMap: Record<string, string> = {
  command: "text-neon-blue",
  info: "text-muted",
  success: "text-green-400",
  repo: "text-foreground",
  done: "text-neon-blue",
  time: "text-neon-orange",
  blank: "",
};

export default function LiveTerminal() {
  const [visibleLines, setVisibleLines] = useState(0);
  const [started, setStarted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Intersection observer — start when in view
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          setStarted(true);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [started]);

  // Reveal lines with their delay
  useEffect(() => {
    if (!started) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    LINES.forEach((line, i) => {
      timers.push(
        setTimeout(() => setVisibleLines(i + 1), line.delay)
      );
    });

    return () => timers.forEach(clearTimeout);
  }, [started]);

  return (
    <div ref={containerRef} className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Chrome bar */}
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/60" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-500/60" />
        </div>
        <span className="mx-auto font-mono text-[11px] text-muted">
          terminal — zsh
        </span>
      </div>

      {/* Content */}
      <div className="h-[340px] overflow-hidden p-4 sm:h-[360px] sm:p-5">
        {LINES.slice(0, visibleLines).map((line, i) => (
          <div
            key={i}
            className={`font-mono text-xs leading-6 sm:text-sm ${colorMap[line.type]} animate-fade-in`}
          >
            {line.text || "\u00A0"}
          </div>
        ))}
        {/* Blinking cursor */}
        {visibleLines < LINES.length && started && (
          <span className="inline-block h-4 w-1.5 animate-pulse bg-neon-blue/80" />
        )}
      </div>
    </div>
  );
}
