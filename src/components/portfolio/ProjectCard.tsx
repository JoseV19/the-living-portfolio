import { Star, GitFork, ExternalLink } from "lucide-react";
import type { Project } from "@/types/database";

// Color map for common languages
const languageColors: Record<string, string> = {
  TypeScript: "bg-blue-500",
  JavaScript: "bg-yellow-400",
  Python: "bg-green-500",
  Rust: "bg-orange-600",
  Go: "bg-cyan-400",
  Java: "bg-red-500",
  "C++": "bg-pink-500",
  Ruby: "bg-red-600",
  Swift: "bg-orange-500",
  Kotlin: "bg-purple-500",
};

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article
      className="
        group relative rounded-xl border border-border bg-card p-6
        transition-all duration-300 ease-out
        hover:border-neon-blue/50 hover:shadow-glow-blue
      "
    >
      {/* Header: name + external link */}
      <div className="mb-3 flex items-start justify-between gap-3">
        <h3 className="font-mono text-lg font-semibold text-foreground transition-colors duration-300 group-hover:text-neon-blue group-hover:text-glow-blue">
          {project.name}
        </h3>

        {project.repo_url && (
          <a
            href={project.repo_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${project.name} on GitHub`}
            className="shrink-0 text-muted transition-colors hover:text-neon-blue"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        )}
      </div>

      {/* Description */}
      <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-muted">
        {project.description || "No description provided."}
      </p>

      {/* Tech stack tags */}
      {project.tech_stack.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {project.tech_stack.map((tech) => (
            <span
              key={tech}
              className="
                rounded-full border border-border bg-background px-3 py-1
                font-mono text-xs text-muted
                transition-all duration-300
                group-hover:border-neon-blue/30 group-hover:text-neon-blue
              "
            >
              {tech}
            </span>
          ))}
        </div>
      )}

      {/* Footer: language + stats */}
      <div className="flex items-center justify-between text-xs text-muted">
        {/* Primary language */}
        {project.language && (
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-block h-3 w-3 rounded-full ${
                languageColors[project.language] || "bg-gray-400"
              }`}
            />
            <span>{project.language}</span>
          </div>
        )}

        {/* Stars + Forks */}
        <div className="flex items-center gap-3">
          {project.stars_count > 0 && (
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5" />
              {project.stars_count.toLocaleString()}
            </span>
          )}
          {project.forks_count > 0 && (
            <span className="flex items-center gap-1">
              <GitFork className="h-3.5 w-3.5" />
              {project.forks_count.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      {/* Featured badge */}
      {project.is_featured && (
        <div className="absolute -top-2 right-4 rounded-full bg-neon-orange px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-background drop-shadow-glow-orange">
          Featured
        </div>
      )}
    </article>
  );
}
