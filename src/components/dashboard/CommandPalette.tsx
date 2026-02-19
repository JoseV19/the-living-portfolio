"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Search,
  BookOpen,
  Users,
  ClipboardCheck,
  BarChart3,
  Settings,
  User,
  GitBranch,
  Sun,
  Moon,
  Paintbrush,
} from "lucide-react";
import { useTranslation } from "@/lib/language/useTranslation";

interface CommandItem {
  id: string;
  label: string;
  category: "pages" | "members" | "repos" | "actions";
  icon: typeof Search;
  href?: string;
  action?: string;
  keywords: string[];
}

export default function CommandPalette() {
  const { t } = useTranslation();

  const COMMANDS: CommandItem[] = [
    // Pages
    { id: "p-repos", label: t("nav.repos"), category: "pages", icon: BookOpen, href: "/dashboard/onboarding", keywords: ["repositories", "onboarding"] },
    { id: "p-team", label: t("nav.team"), category: "pages", icon: Users, href: "/dashboard/onboarding/team", keywords: ["members", "people"] },
    { id: "p-checklist", label: t("nav.checklist"), category: "pages", icon: ClipboardCheck, href: "/dashboard/onboarding/checklist", keywords: ["steps", "tasks", "onboarding"] },
    { id: "p-analytics", label: t("nav.analytics"), category: "pages", icon: BarChart3, href: "/dashboard/analytics", keywords: ["dashboard", "metrics", "charts"] },
    { id: "p-settings", label: t("nav.settings"), category: "pages", icon: Settings, href: "/dashboard/settings", keywords: ["config", "preferences"] },
    // Members
    { id: "m-carlos", label: "Carlos M.", category: "members", icon: User, href: "/dashboard/analytics", keywords: ["carlos"] },
    { id: "m-ana", label: "Ana R.", category: "members", icon: User, href: "/dashboard/analytics", keywords: ["ana"] },
    { id: "m-diego", label: "Diego L.", category: "members", icon: User, href: "/dashboard/analytics", keywords: ["diego"] },
    { id: "m-sofia", label: "Sofia P.", category: "members", icon: User, href: "/dashboard/analytics", keywords: ["sofia"] },
    { id: "m-marco", label: "Marco V.", category: "members", icon: User, href: "/dashboard/analytics", keywords: ["marco"] },
    { id: "m-laura", label: "Laura G.", category: "members", icon: User, href: "/dashboard/analytics", keywords: ["laura"] },
    // Repos
    { id: "r-payments", label: "payments-api", category: "repos", icon: GitBranch, href: "/dashboard/onboarding", keywords: ["payments", "api"] },
    { id: "r-auth", label: "auth-service", category: "repos", icon: GitBranch, href: "/dashboard/onboarding", keywords: ["auth", "authentication"] },
    { id: "r-frontend", label: "frontend-app", category: "repos", icon: GitBranch, href: "/dashboard/onboarding", keywords: ["frontend", "app", "ui"] },
    { id: "r-notif", label: "notification-svc", category: "repos", icon: GitBranch, href: "/dashboard/onboarding", keywords: ["notification", "alerts"] },
    { id: "r-data", label: "data-pipeline", category: "repos", icon: GitBranch, href: "/dashboard/onboarding", keywords: ["data", "pipeline", "etl"] },
    // Dev Pages
    { id: "d-home", label: t("commandPalette.devDashboard"), category: "pages", icon: BookOpen, href: "/dashboard/dev", keywords: ["developer", "my dashboard", "worker"] },
    { id: "d-checklist", label: t("commandPalette.myChecklist"), category: "pages", icon: ClipboardCheck, href: "/dashboard/dev/checklist", keywords: ["my steps", "my tasks"] },
    { id: "d-timeline", label: t("commandPalette.myTimeline"), category: "pages", icon: BookOpen, href: "/dashboard/dev/timeline", keywords: ["milestones", "journey"] },
    { id: "d-repos", label: t("nav.myRepos"), category: "pages", icon: GitBranch, href: "/dashboard/dev/repos", keywords: ["assigned", "my repositories"] },
    { id: "d-team", label: t("commandPalette.teamDirectory"), category: "pages", icon: Users, href: "/dashboard/dev/team", keywords: ["directory", "mentor", "buddy"] },
    { id: "d-inbox", label: t("nav.inbox"), category: "pages", icon: BookOpen, href: "/dashboard/dev/notifications", keywords: ["notifications", "messages"] },
    { id: "d-feedback", label: t("nav.feedback"), category: "pages", icon: BookOpen, href: "/dashboard/dev/feedback", keywords: ["rate", "review", "suggest"] },
    { id: "p-docs", label: t("commandPalette.documentation"), category: "pages", icon: BookOpen, href: "/dashboard/docs", keywords: ["reports", "export", "team report", "documentation"] },
    { id: "d-docs", label: t("commandPalette.myDocs"), category: "pages", icon: BookOpen, href: "/dashboard/dev/docs", keywords: ["my report", "setup guide", "weekly summary"] },
    { id: "d-checkin", label: t("commandPalette.dailyCheckin"), category: "pages", icon: ClipboardCheck, href: "/dashboard/dev/checkin", keywords: ["standup", "daily", "yesterday", "today", "blockers"] },
    { id: "d-achievements", label: t("commandPalette.achievements"), category: "pages", icon: BookOpen, href: "/dashboard/dev/achievements", keywords: ["badges", "trophies", "progress", "earned"] },
    { id: "d-notes", label: t("commandPalette.myNotes"), category: "pages", icon: BookOpen, href: "/dashboard/dev/notes", keywords: ["bookmarks", "notes", "pin", "save"] },
    { id: "d-faq", label: t("commandPalette.faqHelp"), category: "pages", icon: BookOpen, href: "/dashboard/dev/faq", keywords: ["faq", "help", "questions", "answers"] },
    { id: "d-prs", label: t("commandPalette.pullRequests"), category: "pages", icon: GitBranch, href: "/dashboard/dev/prs", keywords: ["prs", "pull requests", "reviews", "code review"] },
    // Actions
    { id: "a-theme", label: t("commandPalette.toggleTheme"), category: "actions", icon: Sun, action: "toggle-theme", keywords: ["dark", "light", "mode"] },
    { id: "a-customizer", label: t("commandPalette.openCustomizer"), category: "actions", icon: Paintbrush, action: "open-customizer", keywords: ["theme", "colors", "customize"] },
  ];

  const CATEGORY_LABELS: Record<string, string> = {
    pages: t("commandPalette.pages"),
    members: t("commandPalette.members"),
    repos: "Repos",
    actions: t("commandPalette.actions"),
  };
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const filtered = query.trim()
    ? COMMANDS.filter((cmd) => {
        const q = query.toLowerCase();
        return (
          cmd.label.toLowerCase().includes(q) ||
          cmd.keywords.some((k) => k.includes(q))
        );
      })
    : COMMANDS;

  const grouped = filtered.reduce<Record<string, CommandItem[]>>((acc, cmd) => {
    (acc[cmd.category] ??= []).push(cmd);
    return acc;
  }, {});

  const flatList = Object.values(grouped).flat();

  const execute = useCallback(
    (cmd: CommandItem) => {
      setOpen(false);
      setQuery("");
      if (cmd.href) {
        router.push(cmd.href);
      } else if (cmd.action === "toggle-theme") {
        setTheme(theme === "dark" ? "light" : "dark");
      }
      // open-customizer: user can click the paintbrush button
    },
    [router, setTheme, theme]
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
        setQuery("");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  function handleKeyNav(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, flatList.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && flatList[selectedIndex]) {
      e.preventDefault();
      execute(flatList[selectedIndex]);
    }
  }

  if (!open) return null;

  let itemIndex = -1;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-black/60 pt-[20vh] backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setOpen(false);
          setQuery("");
        }
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-border bg-background shadow-2xl">
        {/* Search input */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="h-5 w-5 text-muted" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyNav}
            placeholder={t("commandPalette.searchPlaceholder")}
            className="flex-1 bg-transparent font-mono text-sm text-foreground outline-none placeholder:text-muted"
          />
          <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto p-2">
          {flatList.length === 0 ? (
            <p className="px-3 py-6 text-center font-mono text-sm text-muted">
              {t("common.noResults")}
            </p>
          ) : (
            Object.entries(grouped).map(([category, items]) => (
              <div key={category} className="mb-2">
                <p className="px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-muted">
                  {CATEGORY_LABELS[category] ?? category}
                </p>
                {items.map((cmd) => {
                  itemIndex++;
                  const isSelected = itemIndex === selectedIndex;
                  const Icon = cmd.action === "toggle-theme" && theme === "dark" ? Moon : cmd.icon;
                  const currentIdx = itemIndex;

                  return (
                    <button
                      key={cmd.id}
                      onClick={() => execute(cmd)}
                      onMouseEnter={() => setSelectedIndex(currentIdx)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                        isSelected
                          ? "bg-neon-blue/10 text-neon-blue"
                          : "text-foreground hover:bg-card"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="font-mono text-sm">{cmd.label}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 border-t border-border px-4 py-2">
          <span className="flex items-center gap-1 font-mono text-[10px] text-muted">
            <kbd className="rounded border border-border bg-card px-1 py-0.5">↑↓</kbd> {t("commandPalette.navigate")}
          </span>
          <span className="flex items-center gap-1 font-mono text-[10px] text-muted">
            <kbd className="rounded border border-border bg-card px-1 py-0.5">↵</kbd> {t("commandPalette.select")}
          </span>
          <span className="flex items-center gap-1 font-mono text-[10px] text-muted">
            <kbd className="rounded border border-border bg-card px-1 py-0.5">esc</kbd> {t("commandPalette.close")}
          </span>
        </div>
      </div>
    </div>
  );
}
