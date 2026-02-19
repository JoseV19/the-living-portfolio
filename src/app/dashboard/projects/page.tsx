import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import ProjectsManager from "@/components/dashboard/ProjectsManager";
import { toggleProjectFeatured, syncGitHubRepos } from "../actions";
import { fetchGitHubProjects } from "@/lib/github-sync";
import type { Project } from "@/types/database";

// ── Mock data (replaced with Supabase queries in production) ──

function generateMockProjects(): Project[] {
  return [
    {
      id: "p1",
      profile_id: "prof1",
      github_repo_id: 100001,
      name: "kitsune-webflow",
      description:
        "Developer portfolios that build themselves from your GitHub activity.",
      homepage_url: "https://kitsunewebflow.dev",
      repo_url: "https://github.com/user/kitsune-webflow",
      tech_stack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase"],
      language: "TypeScript",
      stars_count: 128,
      forks_count: 24,
      is_featured: true,
      sort_order: 0,
      last_sync: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "p2",
      profile_id: "prof1",
      github_repo_id: 100002,
      name: "rust-cli-toolkit",
      description:
        "High-performance CLI utilities written in Rust. File watchers, log parsers, and system monitors.",
      homepage_url: null,
      repo_url: "https://github.com/user/rust-cli-toolkit",
      tech_stack: ["Rust", "Tokio", "Clap"],
      language: "Rust",
      stars_count: 342,
      forks_count: 57,
      is_featured: true,
      sort_order: 1,
      last_sync: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "p3",
      profile_id: "prof1",
      github_repo_id: 100003,
      name: "neural-api",
      description:
        "REST API for neural network inference with model hot-swapping and WebSocket streaming.",
      homepage_url: null,
      repo_url: "https://github.com/user/neural-api",
      tech_stack: ["Python", "FastAPI", "PyTorch", "Docker"],
      language: "Python",
      stars_count: 89,
      forks_count: 12,
      is_featured: false,
      sort_order: 2,
      last_sync: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "p4",
      profile_id: "prof1",
      github_repo_id: 100004,
      name: "go-microservices",
      description:
        "Event-driven microservices template with NATS and gRPC.",
      homepage_url: null,
      repo_url: "https://github.com/user/go-microservices",
      tech_stack: ["Go", "NATS", "gRPC", "Docker"],
      language: "Go",
      stars_count: 56,
      forks_count: 8,
      is_featured: false,
      sort_order: 3,
      last_sync: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "p5",
      profile_id: "prof1",
      github_repo_id: 100005,
      name: "dotfiles",
      description:
        "Personal dev environment config \u2014 Neovim, tmux, zsh.",
      homepage_url: null,
      repo_url: "https://github.com/user/dotfiles",
      tech_stack: ["Shell", "Lua"],
      language: "Shell",
      stars_count: 15,
      forks_count: 3,
      is_featured: false,
      sort_order: 4,
      last_sync: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "p6",
      profile_id: "prof1",
      github_repo_id: 100006,
      name: "react-component-lib",
      description:
        "Accessible React component library with Storybook docs and full test coverage.",
      homepage_url: null,
      repo_url: "https://github.com/user/react-component-lib",
      tech_stack: ["React", "TypeScript", "Storybook", "Vitest"],
      language: "TypeScript",
      stars_count: 203,
      forks_count: 31,
      is_featured: true,
      sort_order: 5,
      last_sync: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "p7",
      profile_id: "prof1",
      github_repo_id: 100007,
      name: "kubernetes-operator",
      description:
        "Custom Kubernetes operator for managing PostgreSQL clusters.",
      homepage_url: null,
      repo_url: "https://github.com/user/kubernetes-operator",
      tech_stack: ["Go", "Kubernetes", "PostgreSQL"],
      language: "Go",
      stars_count: 78,
      forks_count: 14,
      is_featured: false,
      sort_order: 6,
      last_sync: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "p8",
      profile_id: "prof1",
      github_repo_id: 100008,
      name: "swift-weather-app",
      description:
        "iOS weather app with CoreML-powered forecast predictions.",
      homepage_url: null,
      repo_url: "https://github.com/user/swift-weather-app",
      tech_stack: ["Swift", "SwiftUI", "CoreML"],
      language: "Swift",
      stars_count: 42,
      forks_count: 6,
      is_featured: false,
      sort_order: 7,
      last_sync: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];
}

// ── Page Component ────────────────────────────────────────

export default async function ProjectsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  // Try real GitHub repos first, fall back to mock data
  const githubProjects = await fetchGitHubProjects(userId);
  const projects = githubProjects ?? generateMockProjects();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-mono text-3xl font-bold text-foreground">
          Projects
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage which repositories appear on your portfolio.
        </p>
      </div>
      <ProjectsManager
        initialProjects={projects}
        onToggleFeatured={toggleProjectFeatured}
        onSync={syncGitHubRepos}
      />
    </div>
  );
}
