import Image from "next/image";
import { Github, MapPin, Calendar } from "lucide-react";
import type { Profile } from "@/types/database";

interface HeroSectionProps {
  profile: Profile;
  projectCount: number;
  totalStars: number;
  languageCount: number;
}

export default function HeroSection({
  profile,
  projectCount,
  totalStars,
  languageCount,
}: HeroSectionProps) {
  const joinYear = new Date(profile.created_at).getFullYear();

  return (
    <section className="relative overflow-hidden">
      {/* ── Dot grid background ───────────────────────────── */}
      <div className="tech-grid absolute inset-0" />

      {/* ── Radial glow behind the name ───────────────────── */}
      <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2">
        <div className="h-[500px] w-[500px] rounded-full bg-neon-blue/5 blur-[120px]" />
      </div>

      {/* ── Vignette edge fade ────────────────────────────── */}
      <div className="vignette absolute inset-0" />

      {/* ── Content ───────────────────────────────────────── */}
      <div className="relative z-10 mx-auto max-w-4xl px-6 pb-20 pt-32 text-center sm:pb-28 sm:pt-40">
        {/* Avatar */}
        {profile.avatar_url && (
          <div className="mx-auto mb-8 h-24 w-24 overflow-hidden rounded-full border-2 border-neon-blue/30 shadow-glow-blue sm:h-28 sm:w-28">
            <Image
              src={profile.avatar_url}
              alt={profile.full_name || profile.username}
              width={112}
              height={112}
              className="h-full w-full object-cover"
              priority
            />
          </div>
        )}

        {/* Name — large gradient */}
        <h1 className="text-gradient-hero text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
          {profile.full_name || profile.username}
        </h1>

        {/* Username handle */}
        <p className="mt-3 font-mono text-base text-neon-blue/70 sm:text-lg">
          @{profile.username}
        </p>

        {/* Bio */}
        {profile.bio && (
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {profile.bio}
          </p>
        )}

        {/* Meta chips */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm text-muted">
          {profile.github_username && (
            <a
              href={`https://github.com/${profile.github_username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-4 py-1.5 backdrop-blur-sm transition-all hover:border-neon-blue/40 hover:text-neon-blue"
            >
              <Github className="h-3.5 w-3.5" />
              {profile.github_username}
            </a>
          )}
          <span className="flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-4 py-1.5 backdrop-blur-sm">
            <MapPin className="h-3.5 w-3.5" />
            {projectCount} projects
          </span>
          <span className="flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-4 py-1.5 backdrop-blur-sm">
            <Calendar className="h-3.5 w-3.5" />
            Since {joinYear}
          </span>
        </div>

        {/* Quick stats row */}
        <div className="mx-auto mt-10 grid max-w-md grid-cols-3 divide-x divide-border rounded-xl border border-border bg-card/60 backdrop-blur-sm">
          {[
            { label: "Repos", value: projectCount },
            { label: "Stars", value: totalStars },
            { label: "Languages", value: languageCount },
          ].map((stat) => (
            <div key={stat.label} className="py-4">
              <p className="font-mono text-2xl font-bold text-neon-blue text-glow-blue sm:text-3xl">
                {typeof stat.value === "number"
                  ? stat.value.toLocaleString()
                  : stat.value}
              </p>
              <p className="mt-0.5 text-xs uppercase tracking-wider text-muted">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
