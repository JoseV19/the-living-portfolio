import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import DashboardClerkProvider from "@/components/dashboard/DashboardClerkProvider";
import DashboardNav from "@/components/dashboard/DashboardNav";
import DashboardMobileNav from "@/components/dashboard/DashboardMobileNav";
import { ThemeCustomizerProvider } from "@/lib/theme-customizer/ThemeCustomizerContext";
import { LanguageProvider } from "@/lib/language/LanguageContext";
import ThemeCustomizerButton from "@/components/dashboard/ThemeCustomizerButton";
import CommandPalette from "@/components/dashboard/CommandPalette";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardClerkProvider>
      <LanguageProvider>
      <ThemeCustomizerProvider>
        <div className="min-h-screen bg-background">
          {/* ── Top bar ──────────────────────────────────────── */}
          <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
            <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
              <Link
                href="/dashboard"
                className="font-mono text-lg font-bold text-neon-blue text-glow-blue"
              >
                Kitsune
              </Link>

              <DashboardNav />

              <div className="flex items-center gap-3">
                <ThemeToggle />
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox:
                        "h-8 w-8 ring-2 ring-border hover:ring-neon-blue/50 transition-all",
                    },
                  }}
                />
              </div>
            </div>
          </header>

          <DashboardMobileNav />

          {/* ── Content ──────────────────────────────────────── */}
          <main className="mx-auto max-w-7xl px-6 py-8 pb-24 md:pb-8">
            {children}
          </main>

          <ThemeCustomizerButton />
          <CommandPalette />
        </div>
      </ThemeCustomizerProvider>
      </LanguageProvider>
    </DashboardClerkProvider>
  );
}
