"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Users,
  ClipboardCheck,
  BarChart3,
  Settings,
  Home,
  GitBranch,
  Bell,
  MessageSquare,
  ArrowRight,
  ArrowLeft,
  FileText,
  CalendarCheck,
  Trophy,
} from "lucide-react";
import { useTranslation } from "@/lib/language/useTranslation";

export default function DashboardNav() {
  const pathname = usePathname();
  const { t } = useTranslation();

  const adminNavItems = [
    { href: "/dashboard/onboarding", label: t("nav.repos"), icon: BookOpen, exact: true },
    { href: "/dashboard/onboarding/team", label: t("nav.team"), icon: Users },
    { href: "/dashboard/onboarding/checklist", label: t("nav.checklist"), icon: ClipboardCheck },
    { href: "/dashboard/analytics", label: t("nav.analytics"), icon: BarChart3 },
    { href: "/dashboard/docs", label: t("nav.docs"), icon: FileText },
    { href: "/dashboard/settings", label: t("nav.settings"), icon: Settings },
  ];

  const devNavItems = [
    { href: "/dashboard/dev", label: t("nav.home"), icon: Home, exact: true },
    { href: "/dashboard/dev/checklist", label: t("nav.checklist"), icon: ClipboardCheck },
    { href: "/dashboard/dev/checkin", label: t("nav.checkin"), icon: CalendarCheck },
    { href: "/dashboard/dev/achievements", label: t("nav.badges"), icon: Trophy },
    { href: "/dashboard/dev/repos", label: t("nav.myRepos"), icon: GitBranch },
    { href: "/dashboard/dev/team", label: t("nav.team"), icon: Users },
    { href: "/dashboard/dev/docs", label: t("nav.docs"), icon: FileText },
    { href: "/dashboard/dev/notifications", label: t("nav.inbox"), icon: Bell, badge: 4 },
    { href: "/dashboard/dev/feedback", label: t("nav.feedback"), icon: MessageSquare },
  ];
  const isDevView = pathname.startsWith("/dashboard/dev");
  const navItems = isDevView ? devNavItems : adminNavItems;

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href || pathname === href + "/";
    return pathname.startsWith(href);
  }

  return (
    <nav className="hidden items-center gap-1 md:flex">
      {/* Role switcher */}
      {isDevView ? (
        <Link
          href="/dashboard/onboarding"
          className="mr-2 flex items-center gap-1 rounded-lg px-2 py-1.5 font-mono text-xs text-muted transition-colors hover:bg-card hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" />
          {t("nav.admin")}
        </Link>
      ) : (
        <Link
          href="/dashboard/dev"
          className="mr-2 flex items-center gap-1 rounded-lg px-2 py-1.5 font-mono text-xs text-muted transition-colors hover:bg-card hover:text-foreground"
        >
          {t("nav.dev")}
          <ArrowRight className="h-3 w-3" />
        </Link>
      )}

      <div className="mr-2 h-4 w-px bg-border" />

      {navItems.map((item) => {
        const active = isActive(item.href, (item as { exact?: boolean }).exact);
        const badge = (item as { badge?: number }).badge;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
              active
                ? "bg-neon-blue/10 text-neon-blue"
                : "text-muted hover:bg-card hover:text-foreground"
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
            {badge && badge > 0 && (
              <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-neon-orange/20 px-1 font-mono text-[10px] font-bold text-neon-orange">
                {badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
