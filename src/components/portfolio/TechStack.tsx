import type { Project } from "@/types/database";

interface TechStackProps {
  projects: Project[];
}

/**
 * Aggregates all tech from featured projects and displays them
 * as glowing badges with usage counts.
 */
export default function TechStack({ projects }: TechStackProps) {
  // Count tech occurrences
  const techMap = new Map<string, number>();
  for (const project of projects) {
    for (const tech of project.tech_stack) {
      techMap.set(tech, (techMap.get(tech) || 0) + 1);
    }
    // Include primary language if not already in tech_stack
    if (project.language && !project.tech_stack.includes(project.language)) {
      techMap.set(project.language, (techMap.get(project.language) || 0) + 1);
    }
  }

  // Sort by frequency, then alphabetically
  const sorted = Array.from(techMap.entries()).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
  );

  if (sorted.length === 0) return null;

  return (
    <section className="mx-auto max-w-4xl px-6 py-16">
      <h2 className="mb-8 text-center font-mono text-2xl font-bold text-foreground">
        Tech Stack
      </h2>

      <div className="flex flex-wrap justify-center gap-3">
        {sorted.map(([tech, count]) => (
          <span
            key={tech}
            className="
              group relative rounded-full border border-border bg-card
              px-4 py-2 font-mono text-sm text-muted
              transition-all duration-300
              hover:border-neon-blue/50 hover:text-neon-blue hover:shadow-glow-blue
            "
          >
            {tech}
            {count > 1 && (
              <span className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-neon-blue/10 text-[10px] text-neon-blue">
                {count}
              </span>
            )}
          </span>
        ))}
      </div>
    </section>
  );
}
