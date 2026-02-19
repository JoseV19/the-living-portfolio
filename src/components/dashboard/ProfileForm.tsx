"use client";

import { useState, useRef } from "react";
import { Save, Check, Twitter, Linkedin, Globe, Upload, Loader2 } from "lucide-react";
import { useTranslation } from "@/lib/language/useTranslation";
import type { Profile } from "@/types/database";

const AVATAR_SEEDS = [
  "johndoe", "developer", "coder", "hacker", "builder",
  "engineer", "creator", "pixel", "cyber", "neon",
  "quantum", "binary",
];

const inputClass =
  "w-full rounded-lg border border-border bg-background px-4 py-2.5 font-mono text-sm text-foreground placeholder-muted transition-all focus:border-neon-blue/50 focus:outline-none focus:ring-2 focus:ring-neon-blue/20";

interface ProfileFormProps {
  profile: Profile;
  onSave: (formData: FormData) => Promise<void>;
}

export default function ProfileForm({ profile, onSave }: ProfileFormProps) {
  const { t } = useTranslation();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedAvatar, setSelectedAvatar] = useState(
    profile.avatar_url ?? `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=johndoe`
  );

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("file", file);

      const res = await fetch("/api/upload-avatar", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const body = await res.json();
        alert(body.error || "Upload failed");
        return;
      }

      const { url } = await res.json();
      setSelectedAvatar(url);
    } catch {
      alert("Upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    const formData = new FormData(e.currentTarget);
    formData.set("avatar_url", selectedAvatar);
    try {
      await onSave(formData);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* ── Avatar Selection ──────────────────────────────── */}
      <div>
        <label className="mb-3 block font-mono text-xs uppercase tracking-wider text-muted">
          {t("settings.avatar")}
        </label>
        <div className="flex items-start gap-5">
          {/* Current avatar preview */}
          <div className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedAvatar}
              alt="Avatar preview"
              className="h-20 w-20 rounded-xl border-2 border-neon-blue/30 bg-card object-cover p-1"
            />
          </div>
          {/* Avatar options */}
          <div className="space-y-3">
            {/* Upload custom photo */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-4 py-2 font-mono text-xs text-neon-blue transition-all hover:border-neon-blue/60 hover:bg-neon-blue/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    {t("settings.uploading")}
                  </>
                ) : (
                  <>
                    <Upload className="h-3.5 w-3.5" />
                    {t("settings.uploadPhoto")}
                  </>
                )}
              </button>
              <p className="mt-1 text-[10px] text-muted">
                {t("settings.uploadHint")}
              </p>
            </div>
            {/* DiceBear preset avatars */}
            <div>
              <p className="mb-1.5 text-[10px] uppercase tracking-wider text-muted">
                {t("settings.orChooseAvatar")}
              </p>
              <div className="flex flex-wrap gap-2">
                {AVATAR_SEEDS.map((seed) => {
                  const url = `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${seed}`;
                  const isSelected = selectedAvatar === url;
                  return (
                    <button
                      key={seed}
                      type="button"
                      onClick={() => setSelectedAvatar(url)}
                      className={`rounded-lg border-2 p-0.5 transition-all ${
                        isSelected
                          ? "border-neon-blue shadow-glow-blue"
                          : "border-transparent hover:border-border"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={seed}
                        className="h-10 w-10 rounded-md bg-card"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Name & Headline ───────────────────────────────── */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="full_name" className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
            {t("settings.fullName")}
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            defaultValue={profile.full_name ?? ""}
            className={inputClass}
            placeholder="John Doe"
          />
        </div>
        <div>
          <label htmlFor="headline" className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
            {t("settings.headline")}
          </label>
          <input
            id="headline"
            name="headline"
            type="text"
            defaultValue={profile.headline ?? ""}
            className={inputClass}
            placeholder="Senior Software Engineer"
          />
        </div>
      </div>

      {/* ── Username ──────────────────────────────────────── */}
      <div>
        <label htmlFor="username" className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
          {t("settings.username")}
        </label>
        <div className="flex items-center gap-0">
          <input
            id="username"
            name="username"
            type="text"
            defaultValue={profile.username}
            className="w-full rounded-l-lg border border-r-0 border-border bg-background px-4 py-2.5 font-mono text-sm text-foreground placeholder-muted transition-all focus:border-neon-blue/50 focus:outline-none focus:ring-2 focus:ring-neon-blue/20"
            placeholder="username"
          />
          <span className="whitespace-nowrap rounded-r-lg border border-border bg-card px-3 py-2.5 font-mono text-xs text-muted">
            .kitsunewebflow.dev
          </span>
        </div>
      </div>

      {/* ── Bio ───────────────────────────────────────────── */}
      <div>
        <label htmlFor="bio" className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted">
          {t("settings.bio")}
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          defaultValue={profile.bio ?? ""}
          className={`${inputClass} resize-none`}
          placeholder="A short bio about yourself"
        />
        <p className="mt-1 text-right text-[10px] text-muted">
          {t("settings.bioHint")}
        </p>
      </div>

      {/* ── Social Links ──────────────────────────────────── */}
      <div>
        <label className="mb-3 block font-mono text-xs uppercase tracking-wider text-muted">
          {t("settings.socialLinks")}
        </label>
        <div className="space-y-3">
          {/* Twitter */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-card">
              <Twitter className="h-4 w-4 text-muted" />
            </div>
            <div className="flex flex-1 items-center gap-0">
              <span className="whitespace-nowrap rounded-l-lg border border-r-0 border-border bg-card px-3 py-2.5 font-mono text-xs text-muted">
                x.com/
              </span>
              <input
                name="twitter"
                type="text"
                defaultValue={profile.social_links?.twitter ?? ""}
                className="w-full rounded-r-lg border border-border bg-background px-3 py-2.5 font-mono text-sm text-foreground placeholder-muted transition-all focus:border-neon-blue/50 focus:outline-none focus:ring-2 focus:ring-neon-blue/20"
                placeholder="username"
              />
            </div>
          </div>

          {/* LinkedIn */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-card">
              <Linkedin className="h-4 w-4 text-muted" />
            </div>
            <div className="flex flex-1 items-center gap-0">
              <span className="whitespace-nowrap rounded-l-lg border border-r-0 border-border bg-card px-3 py-2.5 font-mono text-xs text-muted">
                linkedin.com/in/
              </span>
              <input
                name="linkedin"
                type="text"
                defaultValue={profile.social_links?.linkedin ?? ""}
                className="w-full rounded-r-lg border border-border bg-background px-3 py-2.5 font-mono text-sm text-foreground placeholder-muted transition-all focus:border-neon-blue/50 focus:outline-none focus:ring-2 focus:ring-neon-blue/20"
                placeholder="username"
              />
            </div>
          </div>

          {/* Website */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-card">
              <Globe className="h-4 w-4 text-muted" />
            </div>
            <input
              name="website"
              type="url"
              defaultValue={profile.social_links?.website ?? ""}
              className={inputClass}
              placeholder="https://yoursite.dev"
            />
          </div>
        </div>
      </div>

      {/* ── Save ──────────────────────────────────────────── */}
      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-5 py-2.5 font-mono text-sm text-neon-blue transition-all hover:border-neon-blue/60 hover:bg-neon-blue/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saved ? (
          <>
            <Check className="h-4 w-4" />
            {t("settings.saved")}
          </>
        ) : saving ? (
          t("settings.saving")
        ) : (
          <>
            <Save className="h-4 w-4" />
            {t("settings.saveProfile")}
          </>
        )}
      </button>
    </form>
  );
}
