"use client";

const TECHS = [
  "Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase",
  "Rust", "Go", "Python", "Node.js", "Docker",
  "PostgreSQL", "GraphQL", "Prisma", "tRPC", "Svelte",
  "Vue.js", "Astro", "Deno", "Bun", "Redis",
];

// Duplicate for seamless loop
const DOUBLED = [...TECHS, ...TECHS];
const DOUBLED_REVERSED = [...DOUBLED].reverse();

export default function TechMarquee() {
  return (
    <div className="relative overflow-hidden py-8">
      {/* Fade edges */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-background to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background to-transparent" />

      {/* Row 1 — left to right */}
      <div className="mb-3 flex animate-marquee gap-3">
        {DOUBLED.map((tech, i) => (
          <span
            key={`a-${i}`}
            className="shrink-0 rounded-full border border-border bg-card px-4 py-1.5 font-mono text-xs text-muted transition-colors hover:border-neon-blue/40 hover:text-neon-blue"
          >
            {tech}
          </span>
        ))}
      </div>

      {/* Row 2 — right to left */}
      <div className="flex animate-marquee-reverse gap-3">
        {DOUBLED_REVERSED.map((tech, i) => (
          <span
            key={`b-${i}`}
            className="shrink-0 rounded-full border border-border bg-card px-4 py-1.5 font-mono text-xs text-muted transition-colors hover:border-neon-orange/40 hover:text-neon-orange"
          >
            {tech}
          </span>
        ))}
      </div>
    </div>
  );
}
