import { Github, Mail, Twitter, Download } from "lucide-react";
import type { Profile } from "@/types/database";

interface ContactSectionProps {
  profile: Profile;
}

const SOCIAL_LINKS = (githubUsername: string | null) => [
  {
    label: "GitHub",
    href: githubUsername
      ? `https://github.com/${githubUsername}`
      : "#",
    icon: Github,
  },
  {
    label: "Email",
    href: "mailto:hello@example.com",
    icon: Mail,
  },
  {
    label: "X / Twitter",
    href: "https://x.com",
    icon: Twitter,
  },
];

/**
 * Server component for the bottom of the portfolio page.
 * Displays social links, a download resume button, and
 * an availability badge.
 */
export default function ContactSection({ profile }: ContactSectionProps) {
  const socialLinks = SOCIAL_LINKS(profile.github_username);

  return (
    <section className="mx-auto max-w-3xl px-6 py-20 text-center">
      {/* Heading */}
      <h2 className="text-gradient-hero text-4xl font-bold tracking-tight sm:text-5xl">
        Let&apos;s Connect
      </h2>
      <p className="mx-auto mt-4 max-w-md text-base text-muted sm:text-lg">
        Interested in collaborating? Let&apos;s talk.
      </p>

      {/* Social links */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        {socialLinks.map((link) => {
          const Icon = link.icon;
          return (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="
                group flex items-center gap-3 rounded-xl border border-border
                bg-card px-6 py-4 font-mono text-sm text-foreground
                transition-all duration-300
                hover:border-neon-blue/40 hover:shadow-glow-blue
              "
            >
              <Icon className="h-5 w-5 text-muted transition-colors duration-300 group-hover:text-neon-blue" />
              <span className="transition-colors duration-300 group-hover:text-neon-blue">
                {link.label}
              </span>
            </a>
          );
        })}
      </div>

      {/* Download Resume button */}
      <div className="mt-10">
        <a
          href="#"
          className="
            inline-flex items-center gap-2 rounded-xl border border-neon-orange/30
            bg-neon-orange/10 px-6 py-3 font-mono text-sm font-semibold text-neon-orange
            transition-all duration-300
            hover:border-neon-orange/60 hover:bg-neon-orange/20 hover:shadow-glow-orange
          "
        >
          <Download className="h-4 w-4" />
          Download Resume
        </a>
      </div>

      {/* Availability badge */}
      <div className="mt-8 flex items-center justify-center gap-2">
        <span className="relative flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-green-500" />
        </span>
        <span className="font-mono text-sm text-green-400">
          Available for hire
        </span>
      </div>

      {/* Divider */}
      <div className="glow-line mx-auto mt-16 max-w-xs" />

      {/* Footer text */}
      <p className="mt-6 font-mono text-xs text-muted">
        Built with Kitsune Webflow
      </p>
    </section>
  );
}
