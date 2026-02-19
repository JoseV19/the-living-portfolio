import type { Project } from "@/types/database";

interface LanguageBreakdownProps {
  projects: Project[];
}

/** Color mapping for common programming languages. */
const languageBarColors: Record<string, string> = {
  TypeScript: "bg-blue-500",
  JavaScript: "bg-yellow-400",
  Python: "bg-green-500",
  Rust: "bg-orange-600",
  Go: "bg-cyan-400",
  Java: "bg-red-500",
  "C++": "bg-pink-500",
  C: "bg-violet-500",
  "C#": "bg-purple-500",
  Ruby: "bg-red-600",
  Swift: "bg-orange-500",
  Kotlin: "bg-purple-500",
  PHP: "bg-indigo-400",
  Dart: "bg-sky-400",
  Scala: "bg-red-400",
  Shell: "bg-emerald-500",
  Lua: "bg-blue-700",
  Haskell: "bg-violet-600",
  Elixir: "bg-purple-400",
  Zig: "bg-amber-500",
};

const languageTextColors: Record<string, string> = {
  TypeScript: "text-blue-500",
  JavaScript: "text-yellow-400",
  Python: "text-green-500",
  Rust: "text-orange-600",
  Go: "text-cyan-400",
  Java: "text-red-500",
  "C++": "text-pink-500",
  C: "text-violet-500",
  "C#": "text-purple-500",
  Ruby: "text-red-600",
  Swift: "text-orange-500",
  Kotlin: "text-purple-500",
  PHP: "text-indigo-400",
  Dart: "text-sky-400",
  Scala: "text-red-400",
  Shell: "text-emerald-500",
  Lua: "text-blue-700",
  Haskell: "text-violet-600",
  Elixir: "text-purple-400",
  Zig: "text-amber-500",
};

/**
 * Server component that aggregates languages from all projects and
 * renders animated horizontal bars showing the language distribution.
 */
export default function LanguageBreakdown({ projects }: LanguageBreakdownProps) {
  // Aggregate languages from all projects, counting occurrences
  const langMap = new Map<string, number>();
  for (const project of projects) {
    if (project.language) {
      langMap.set(project.language, (langMap.get(project.language) || 0) + 1);
    }
  }

  // Sort by count descending, then alphabetically
  const sorted = Array.from(langMap.entries()).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
  );

  if (sorted.length === 0) return null;

  const maxCount = sorted[0][1];
  const totalRepos = projects.length;

  return (
    <section className="mx-auto max-w-2xl px-6 py-16">
      <h2 className="mb-2 text-center font-mono text-2xl font-bold text-foreground">
        Language Distribution
      </h2>
      <p className="mb-10 text-center font-mono text-sm text-muted">
        Across{" "}
        <span className="text-neon-blue text-glow-blue font-semibold">
          {totalRepos}
        </span>{" "}
        {totalRepos === 1 ? "repository" : "repositories"}
      </p>

      <div className="space-y-4">
        {sorted.map(([language, count]) => {
          const percentage = Math.round((count / maxCount) * 100);
          const repoPercentage = Math.round((count / totalRepos) * 100);
          const barColor = languageBarColors[language] || "bg-gray-400";
          const textColor = languageTextColors[language] || "text-gray-400";

          return (
            <div key={language} className="group">
              <div className="mb-1.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block h-3 w-3 rounded-full ${barColor}`}
                  />
                  <span className="font-mono text-sm font-medium text-foreground">
                    {language}
                  </span>
                  <span className="font-mono text-xs text-muted">
                    {count} {count === 1 ? "repo" : "repos"}
                  </span>
                </div>
                <span className={`font-mono text-sm font-semibold ${textColor}`}>
                  {repoPercentage}%
                </span>
              </div>

              {/* Bar track */}
              <div className="h-2 w-full overflow-hidden rounded-full bg-border/50">
                <div
                  className={`h-full rounded-full ${barColor} transition-all duration-1000 ease-out`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
