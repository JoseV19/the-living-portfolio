"use client";

import { useState } from "react";
import { BookOpen, Wrench, FolderTree, Terminal } from "lucide-react";
import type { OnboardingRepo } from "@/types/onboarding";
import ReadmeViewer from "./ReadmeViewer";
import SetupGuide from "./SetupGuide";
import FileTreeView from "./FileTreeView";
import CommandsPanel from "./CommandsPanel";

const tabs = [
  { id: "readme", label: "README", icon: BookOpen },
  { id: "setup", label: "Setup Guide", icon: Wrench },
  { id: "architecture", label: "Architecture", icon: FolderTree },
  { id: "commands", label: "Commands", icon: Terminal },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function RepoDetailTabs({ repo }: { repo: OnboardingRepo }) {
  const [activeTab, setActiveTab] = useState<TabId>("readme");
  const analysis = repo.analysis;

  return (
    <div>
      {/* Tab bar */}
      <div className="mb-6 flex gap-1 border-b border-border">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm transition-colors ${
                active
                  ? "border-neon-blue text-neon-blue"
                  : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div>
        {activeTab === "readme" && (
          <ReadmeViewer content={repo.readme_md} />
        )}
        {activeTab === "setup" && analysis && (
          <SetupGuide content={analysis.setup_instructions} />
        )}
        {activeTab === "architecture" && analysis && (
          <FileTreeView modules={analysis.important_modules} />
        )}
        {activeTab === "commands" && analysis && (
          <CommandsPanel
            commands={analysis.commands}
            envVariables={analysis.env_variables}
          />
        )}
      </div>
    </div>
  );
}
