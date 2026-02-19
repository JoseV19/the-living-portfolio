"use client";

import { useState } from "react";
import { Folder, FileCode, ChevronDown, ChevronRight } from "lucide-react";
import type { ImportantModule } from "@/types/onboarding";

function ModuleItem({ module }: { module: ImportantModule }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-lg border border-border bg-card">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-card/80"
      >
        <Folder className="h-4 w-4 shrink-0 text-neon-blue" />
        <div className="flex-1">
          <p className="font-mono text-sm font-medium text-foreground">
            {module.path}
          </p>
          <p className="text-xs text-muted">{module.description}</p>
        </div>
        {module.files.length > 0 &&
          (expanded ? (
            <ChevronDown className="h-4 w-4 text-muted" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted" />
          ))}
      </button>
      {expanded && module.files.length > 0 && (
        <div className="border-t border-border px-4 py-3">
          <div className="space-y-1.5">
            {module.files.map((file) => (
              <div key={file} className="flex items-center gap-2">
                <FileCode className="h-3.5 w-3.5 text-muted" />
                <span className="font-mono text-xs text-muted">{file}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function FileTreeView({
  modules,
}: {
  modules: ImportantModule[];
}) {
  if (modules.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted">
        No important modules identified.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {modules.map((module) => (
        <ModuleItem key={module.path} module={module} />
      ))}
    </div>
  );
}
