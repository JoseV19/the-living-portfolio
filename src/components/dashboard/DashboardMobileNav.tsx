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
  FileText,
  CalendarCheck,
} from "lucide-react";
import { useTranslation } from "@/lib/language/useTranslation";

export default function DashboardMobileNav() {
  const pathname = usePathname();
  const { t } = useTranslation();

  const adminNavItems = [
    { href: "/dashboard/onboarding", label: t("nav.repos"), icon: BookOpen, exact: true },
    { href: "/dashboard/onboarding/team", label: t("nav.team"), icon: Users },
    { href: "/dashboard/analytics", label: t("nav.analytics"), icon: BarChart3 },
    { href: "/dashboard/docs", label: t("nav.docs"), icon: FileText },
    { href: "/dashboard/settings", label: t("nav.settings"), icon: Settings },
  ];

  const devNavItems = [
    { href: "/dashboard/dev", label: t("nav.home"), icon: Home, exact: true },
    { href: "/dashboard/dev/checklist", label: t("nav.checklist"), icon: ClipboardCheck },
    { href: "/dashboard/dev/checkin", label: t("nav.checkin"), icon: CalendarCheck },
    { href: "/dashboard/dev/repos", label: t("nav.myRepos"), icon: GitBranch },
    { href: "/dashboard/dev/notifications", label: t("nav.inbox"), icon: Bell, badge: true },
  ];
  const isDevView = pathname.startsWith("/dashboard/dev");
  const navItems = isDevView ? devNavItems : adminNavItems;

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href || pathname === href + "/";
    return pathname.startsWith(href);
  }

  return (
    <nav className="fixed bottom-0 left-0 z-40 flex w-full border-t border-border bg-background/90 backdrop-blur-md md:hidden">
      {navItems.map((item) => {
        const active = isActive(item.href, (item as { exact?: boolean }).exact);
        const hasBadge = (item as { badge?: boolean }).badge;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative flex flex-1 flex-col items-center gap-1 py-3 transition-colors ${
              active ? "text-neon-blue" : "text-muted hover:text-neon-blue"
            }`}
          >
            {active && (
              <span className="absolute top-0 h-0.5 w-8 rounded-full bg-neon-blue" />
            )}
            <span className="relative">
              <item.icon className="h-5 w-5" />
              {hasBadge && (
                <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-neon-orange" />
              )}
            </span>
            <span className="text-[10px]">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
