import { notFound } from "next/navigation";
import type { Metadata } from "next";
import HeroSection from "@/components/portfolio/HeroSection";
import ProjectCard from "@/components/portfolio/ProjectCard";
import TechStack from "@/components/portfolio/TechStack";
import ViewTracker from "@/components/portfolio/ViewTracker";
import ContributionGrid from "@/components/portfolio/ContributionGrid";
import LanguageBreakdown from "@/components/portfolio/LanguageBreakdown";
import ActivityTimeline from "@/components/portfolio/ActivityTimeline";
import ContactSection from "@/components/portfolio/ContactSection";
import { getProfileByUsername } from "@/lib/profile-store";
import type { Profile, Project } from "@/types/database";

// ── ISR: revalidate every 60 seconds ──────────────────────
export const revalidate = 60;

// ── Mock data fetcher (replace with Supabase in production) ─

async function getPortfolioData(username: string): Promise<{
  profile: Profile;
  projects: Project[];
} | null> {
  // Check the profile store first (saved from dashboard settings)
  const savedProfile = getProfileByUsername(username);
  if (savedProfile) {
    // TODO: fetch real projects from GitHub or Supabase
    // For now, return saved profile with mock projects
    const projects = getMockProjects(username, savedProfile.id);
    return { profile: savedProfile, projects };
  }

  // Fall back to hardcoded mock data for demo usernames
  const validUsernames = ["johndoe", "janedoe", "devuser"];
  if (!validUsernames.includes(username)) return null;

  const profile: Profile = {
    id: "prof-001",
    user_id: "user_2xAbc123",
    username,
    full_name: username === "johndoe" ? "John Doe" : username === "janedoe" ? "Jane Doe" : "Dev User",
    avatar_url: `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${username}`,
    bio: "Full-stack developer obsessed with building tools that make developers more productive. Open source contributor. Rust enthusiast.",
    headline: "Senior Software Engineer",
    github_username: username,
    social_links: {
      twitter: username,
      linkedin: username,
      website: `https://${username}.dev`,
    },
    stats: {},
    theme_settings: {
      primary_color: "#00FFFF",
      bg_color: "#0D0D0D",
      font: "JetBrains Mono",
      layout: "grid",
    },
    created_at: "2023-03-15T00:00:00Z",
    updated_at: new Date().toISOString(),
  };

  return { profile, projects: getMockProjects(username, profile.id) };
}

function getMockProjects(username: string, profileId: string): Project[] {
  return [
    {
      id: "p1",
      profile_id: profileId,
      github_repo_id: 100001,
      name: "kitsune-webflow",
      description:
        "Developer portfolios that build themselves from GitHub. Real-time sync, analytics dashboard, and a design system that actually looks good.",
      homepage_url: "https://kitsunewebflow.dev",
      repo_url: `https://github.com/${username}/kitsune-webflow`,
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
      profile_id: profileId,
      github_repo_id: 100002,
      name: "rust-cli-toolkit",
      description:
        "High-performance CLI utilities written in Rust. Includes file watchers, log parsers, and system monitors with async I/O.",
      homepage_url: null,
      repo_url: `https://github.com/${username}/rust-cli-toolkit`,
      tech_stack: ["Rust", "Tokio", "Clap", "Serde"],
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
      profile_id: profileId,
      github_repo_id: 100003,
      name: "neural-api",
      description:
        "REST API for neural network inference. Supports model hot-swapping, batched predictions, and real-time WebSocket streaming.",
      homepage_url: null,
      repo_url: `https://github.com/${username}/neural-api`,
      tech_stack: ["Python", "FastAPI", "PyTorch", "Docker"],
      language: "Python",
      stars_count: 89,
      forks_count: 12,
      is_featured: true,
      sort_order: 2,
      last_sync: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "p4",
      profile_id: profileId,
      github_repo_id: 100004,
      name: "go-microservices",
      description:
        "Production-ready microservices template with event-driven architecture using NATS, gRPC, and OpenTelemetry.",
      homepage_url: null,
      repo_url: `https://github.com/${username}/go-microservices`,
      tech_stack: ["Go", "NATS", "gRPC", "Docker"],
      language: "Go",
      stars_count: 56,
      forks_count: 8,
      is_featured: true,
      sort_order: 3,
      last_sync: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "p5",
      profile_id: profileId,
      github_repo_id: 100005,
      name: "react-cyber-ui",
      description:
        "A dark-mode-first React component library with neon glow effects, animated borders, and cyber-ops design system.",
      homepage_url: null,
      repo_url: `https://github.com/${username}/react-cyber-ui`,
      tech_stack: ["React", "TypeScript", "Tailwind CSS", "Storybook"],
      language: "TypeScript",
      stars_count: 203,
      forks_count: 31,
      is_featured: true,
      sort_order: 4,
      last_sync: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "p6",
      profile_id: profileId,
      github_repo_id: 100006,
      name: "k8s-autopilot",
      description:
        "Kubernetes operator for automated scaling and self-healing. ML-based prediction for resource allocation.",
      homepage_url: null,
      repo_url: `https://github.com/${username}/k8s-autopilot`,
      tech_stack: ["Go", "Kubernetes", "Prometheus"],
      language: "Go",
      stars_count: 175,
      forks_count: 22,
      is_featured: true,
      sort_order: 5,
      last_sync: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];
}

// ── Generate static paths for known users ─────────────────

export async function generateStaticParams() {
  // Production:
  // const supabase = createServiceClient();
  // const { data } = await supabase.from("profiles").select("username");
  // return (data ?? []).map((p) => ({ username: p.username }));

  return [
    { username: "johndoe" },
    { username: "janedoe" },
    { username: "devuser" },
  ];
}

// ── Dynamic metadata for SEO ──────────────────────────────

interface PageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { username } = await params;
  const data = await getPortfolioData(username);

  if (!data) {
    return { title: "Portfolio Not Found" };
  }

  const { profile, projects } = data;
  const name = profile.full_name || profile.username;
  const techList = Array.from(new Set(projects.flatMap((p) => p.tech_stack)))
    .slice(0, 5)
    .join(", ");

  return {
    title: `${name} — Developer Portfolio`,
    description:
      profile.bio || `${name}'s developer portfolio. Building with ${techList}.`,
    openGraph: {
      title: `${name} — Developer Portfolio`,
      description: profile.bio || `Check out ${name}'s projects and tech stack.`,
      type: "profile",
      url: `/${profile.username}`,
      images: profile.avatar_url ? [{ url: profile.avatar_url }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} — Developer Portfolio`,
      description: profile.bio || `Check out ${name}'s projects and tech stack.`,
    },
    robots: { index: true, follow: true },
  };
}

// ── Page Component ────────────────────────────────────────

export default async function PortfolioPage({ params }: PageProps) {
  const { username } = await params;
  const data = await getPortfolioData(username);

  if (!data) notFound();

  const { profile, projects } = data;
  const totalStars = projects.reduce((s, p) => s + p.stars_count, 0);
  const uniqueLangs = Array.from(new Set(projects.map((p) => p.language).filter(Boolean)));

  return (
    <>
      {/* Non-blocking view tracker */}
      <ViewTracker profileId={profile.id} />

      <div className="relative min-h-screen bg-background">
        {/* ── Hero ────────────────────────────────────────── */}
        <HeroSection
          profile={profile}
          projectCount={projects.length}
          totalStars={totalStars}
          languageCount={uniqueLangs.length}
        />

        {/* ── Divider glow line ───────────────────────────── */}
        <div className="mx-auto h-px max-w-3xl bg-gradient-to-r from-transparent via-neon-blue/40 to-transparent" />

        {/* ── Featured Projects ───────────────────────────── */}
        <section className="relative mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <h2 className="mb-2 text-center font-mono text-2xl font-bold text-foreground sm:text-3xl">
            Featured Projects
          </h2>
          <p className="mb-12 text-center text-sm text-muted">
            {projects.length} repositories &middot; {totalStars.toLocaleString()} total
            stars &middot; {uniqueLangs.length} languages
          </p>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </section>

        {/* ── Tech Stack Aggregate ────────────────────────── */}
        <div className="mx-auto h-px max-w-3xl bg-gradient-to-r from-transparent via-border to-transparent" />
        <TechStack projects={projects} />

        {/* ── Language Breakdown ────────────────────────── */}
        <div className="mx-auto h-px max-w-3xl bg-gradient-to-r from-transparent via-border to-transparent" />
        <LanguageBreakdown projects={projects} />

        {/* ── Contribution Grid (GitHub heatmap) ───────── */}
        <div className="mx-auto h-px max-w-3xl bg-gradient-to-r from-transparent via-neon-blue/20 to-transparent" />
        <ContributionGrid />

        {/* ── Recent Activity Timeline ─────────────────── */}
        <div className="mx-auto h-px max-w-3xl bg-gradient-to-r from-transparent via-border to-transparent" />
        <ActivityTimeline />

        {/* ── Contact & Social Links ───────────────────── */}
        <div className="mx-auto h-px max-w-3xl bg-gradient-to-r from-transparent via-neon-blue/30 to-transparent" />
        <ContactSection profile={profile} />
      </div>
    </>
  );
}
