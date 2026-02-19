"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import {
  getProfileByUserId,
  getDefaultProfile,
  upsertProfile,
} from "@/lib/profile-store";

/**
 * Toggle a project's is_featured status.
 * Called optimistically from the client, then persisted here.
 * In production: updates Supabase. Currently mock.
 */
export async function toggleProjectFeatured(
  projectId: string,
  featured: boolean
) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  // In production: update Supabase
  // const supabase = createServiceClient();
  // await supabase.from("projects").update({ is_featured: featured }).eq("id", projectId);
  void projectId;
  void featured;

  revalidatePath("/dashboard");
}

/**
 * Trigger a GitHub sync for the current user.
 * Fetches repos from GitHub and revalidates the dashboard pages.
 * In production: persists to Supabase. Currently just revalidates to re-fetch.
 */
export async function syncGitHubRepos() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  // Revalidate so the page re-fetches from GitHub on next load
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/projects");
}

/**
 * Update the user's profile information.
 * Persists to a local JSON file (replace with Supabase in production).
 */
export async function updateProfile(formData: FormData) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const existing = getProfileByUserId(userId) ?? getDefaultProfile(userId);

  const updated = {
    ...existing,
    full_name: (formData.get("full_name") as string) || null,
    username: (formData.get("username") as string) || existing.username,
    bio: (formData.get("bio") as string) || null,
    headline: (formData.get("headline") as string) || null,
    avatar_url: (formData.get("avatar_url") as string) || existing.avatar_url,
    social_links: {
      twitter: (formData.get("twitter") as string) || null,
      linkedin: (formData.get("linkedin") as string) || null,
      website: (formData.get("website") as string) || null,
    },
    theme_settings: {
      primary_color:
        (formData.get("primary_color") as string) ||
        existing.theme_settings.primary_color,
      bg_color: existing.theme_settings.bg_color,
      font:
        (formData.get("font") as string) || existing.theme_settings.font,
      layout:
        (formData.get("layout") as string) || existing.theme_settings.layout,
    },
  };

  upsertProfile(userId, updated);

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard");
  // Revalidate the public portfolio page if username exists
  if (updated.username) {
    revalidatePath(`/${updated.username}`);
  }
}
