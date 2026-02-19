"use client";

import { useState } from "react";
import { Paintbrush } from "lucide-react";
import ThemeCustomizerPanel from "./ThemeCustomizerPanel";

export default function ThemeCustomizerButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card shadow-lg transition-all hover:border-neon-blue/40 hover:shadow-glow-blue md:bottom-6"
        aria-label="Customize appearance"
      >
        <Paintbrush className="h-5 w-5 text-neon-blue" />
      </button>

      {open && <ThemeCustomizerPanel onClose={() => setOpen(false)} />}
    </>
  );
}
