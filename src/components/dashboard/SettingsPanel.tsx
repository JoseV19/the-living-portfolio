"use client";

import { useState } from "react";
import { Github, CheckCircle, Clock, FolderGit2, Globe } from "lucide-react";
import SyncButton from "@/components/ui/SyncButton";
import ProfileForm from "@/components/dashboard/ProfileForm";
import DangerZone from "@/components/dashboard/DangerZone";
import { useTranslation } from "@/lib/language/useTranslation";
import type { Profile } from "@/types/database";

interface SettingsPanelProps {
  profile: Profile;
  onSave: (formData: FormData) => Promise<void>;
  onSync: () => Promise<void>;
}

export default function SettingsPanel({
  profile,
  onSave,
  onSync,
}: SettingsPanelProps) {
  const [syncing, setSyncing] = useState(false);
  const { t, locale, setLocale } = useTranslation();

  async function handleSync() {
    setSyncing(true);
    try {
      await onSync();
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* ── Profile Information ─────────────────────────────── */}
      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="mb-6 font-mono text-lg font-semibold text-foreground">
          {t("settings.profileInformation")}
        </h2>
        <ProfileForm profile={profile} onSave={onSave} />
      </section>

      {/* ── GitHub Connection ──────────────────────────────── */}
      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="mb-6 font-mono text-lg font-semibold text-foreground">
          {t("settings.githubConnection")}
        </h2>

        <div className="space-y-4">
          {/* Status */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-blue/10">
              <Github className="h-5 w-5 text-neon-blue" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-medium text-foreground">
                  @{profile.github_username}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2 py-0.5 text-[10px] font-medium text-green-500">
                  <CheckCircle className="h-3 w-3" />
                  {t("settings.connected")}
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-3 text-xs text-muted">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {t("settings.lastSynced")}
                </span>
                <span className="flex items-center gap-1">
                  <FolderGit2 className="h-3 w-3" />{t("settings.reposSynced")}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <SyncButton onClick={handleSync} loading={syncing} />
            <button className="rounded-lg border border-border px-4 py-2 font-mono text-sm text-muted transition-colors hover:border-red-500/30 hover:text-red-500">
              {t("settings.disconnect")}
            </button>
          </div>
        </div>
      </section>

      {/* ── Language Preference ─────────────────────────────── */}
      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="mb-2 font-mono text-lg font-semibold text-foreground">
          <Globe className="mr-2 inline-block h-5 w-5" />
          {t("settings.languagePreference")}
        </h2>
        <p className="mb-4 font-mono text-xs text-muted">
          {t("settings.languageDescription")}
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setLocale("en")}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 font-mono text-sm transition-all ${
              locale === "en"
                ? "border-neon-blue/50 bg-neon-blue/10 text-neon-blue"
                : "border-border text-muted hover:border-neon-blue/30 hover:text-foreground"
            }`}
          >
            <span className="text-base">🇺🇸</span>
            {t("settings.english")}
          </button>
          <button
            onClick={() => setLocale("es")}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 font-mono text-sm transition-all ${
              locale === "es"
                ? "border-neon-blue/50 bg-neon-blue/10 text-neon-blue"
                : "border-border text-muted hover:border-neon-blue/30 hover:text-foreground"
            }`}
          >
            <span className="text-base">🇪🇸</span>
            {t("settings.spanish")}
          </button>
        </div>
      </section>

      {/* ── Danger Zone ────────────────────────────────────── */}
      <section className="rounded-xl border border-red-500/20 bg-card p-6">
        <h2 className="mb-6 flex items-center gap-2 font-mono text-lg font-semibold text-red-500">
          {t("settings.dangerZone")}
        </h2>
        <DangerZone />
      </section>
    </div>
  );
}
