"use client";

import { ExternalLink } from "lucide-react";

interface PreviewPortfolioLinkProps {
  username: string | null;
}

export default function PreviewPortfolioLink({
  username,
}: PreviewPortfolioLinkProps) {
  if (!username) return null;

  return (
    <a
      href={`/${username}`}
      target="_blank"
      rel="noopener noreferrer"
      className="hidden items-center gap-1.5 rounded-lg border border-neon-blue/20 px-3 py-1.5 font-mono text-xs text-neon-blue transition-all hover:border-neon-blue/50 hover:bg-neon-blue/10 sm:inline-flex"
    >
      <ExternalLink className="h-3 w-3" />
      View Portfolio
    </a>
  );
}
