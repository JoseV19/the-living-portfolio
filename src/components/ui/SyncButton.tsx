"use client";

import { RefreshCw } from "lucide-react";

interface SyncButtonProps {
  onClick: () => void;
  loading: boolean;
}

export default function SyncButton({ onClick, loading }: SyncButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="
        inline-flex items-center gap-2 rounded-lg border border-neon-blue/30
        bg-neon-blue/10 px-4 py-2 font-mono text-sm text-neon-blue
        transition-all duration-300
        hover:border-neon-blue/60 hover:bg-neon-blue/20 hover:shadow-glow-blue
        disabled:cursor-not-allowed disabled:opacity-50
      "
    >
      <RefreshCw
        className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
      />
      {loading ? "Syncing..." : "Sync GitHub"}
    </button>
  );
}
