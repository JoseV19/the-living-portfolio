import { NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { createServiceClient } from "@/lib/supabase/server";
import {
  fetchUserRepos,
  filterRelevantRepos,
  extractTechStack,
  GitHubRateLimitError,
} from "@/lib/github";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/sync-github
 *
 * Syncs the authenticated user's GitHub repos into Supabase.
 * - Requires Clerk session with GitHub OAuth token
 * - Filters repos: ≥5 stars OR topic "portfolio"
 * - Upserts into the `projects` table
 * - Returns rate-limit-aware errors with Retry-After header
 */
export async function POST() {
  try {
    // ── 1. Authenticate via Clerk ──────────────────────────
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // ── 2. Get GitHub OAuth token from Clerk ───────────────
    const client = await clerkClient();
    const tokenResponse = await client.users.getUserOauthAccessToken(
      userId,
      "github"
    );

    const accessToken = tokenResponse.data?.[0]?.token;

    if (!accessToken) {
      return NextResponse.json(
        {
          error: "GitHub account not connected",
          detail: "Connect your GitHub account in Settings to enable sync.",
        },
        { status: 400 }
      );
    }

    // ── 3. Fetch & filter GitHub repos ─────────────────────
    const { repos } = await fetchUserRepos(accessToken);
    const relevant = filterRelevantRepos(repos);

    if (relevant.length === 0) {
      return NextResponse.json({
        synced: 0,
        message:
          'No repos matched. Star repos (≥5) or add the "portfolio" topic.',
      });
    }

    // ── 4. Resolve profile_id from Supabase ────────────────
    const supabase = createServiceClient();

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id")
      .eq("user_id", userId)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: "Profile not found. Complete onboarding first." },
        { status: 404 }
      );
    }

    // ── 5. Upsert repos into projects table ────────────────
    const upsertPayload = relevant.map((repo) => ({
      profile_id: profile.id,
      github_repo_id: repo.id,
      name: repo.name,
      description: repo.description,
      homepage_url: repo.homepage,
      repo_url: repo.html_url,
      tech_stack: extractTechStack(repo.topics),
      language: repo.language,
      stars_count: repo.stargazers_count,
      forks_count: repo.forks_count,
      is_featured: repo.topics.includes("portfolio"),
      last_sync: new Date().toISOString(),
    }));

    const { error: upsertError, count } = await supabase
      .from("projects")
      .upsert(upsertPayload, {
        onConflict: "profile_id,github_repo_id",
        count: "exact",
      });

    if (upsertError) {
      console.error("[sync-github] Supabase upsert error:", upsertError);
      return NextResponse.json(
        { error: "Failed to save projects", detail: upsertError.message },
        { status: 500 }
      );
    }

    // ── 6. Clean up: remove projects that are no longer relevant
    const syncedRepoIds = relevant.map((r) => r.id);

    await supabase
      .from("projects")
      .delete()
      .eq("profile_id", profile.id)
      .not("github_repo_id", "in", `(${syncedRepoIds.join(",")})`);

    // ── 7. Success ─────────────────────────────────────────
    return NextResponse.json({
      synced: count ?? relevant.length,
      repos: relevant.map((r) => ({
        name: r.name,
        stars: r.stargazers_count,
        topics: r.topics,
      })),
    });
  } catch (error) {
    // ── Rate Limit Handler ─────────────────────────────────
    if (error instanceof GitHubRateLimitError) {
      return NextResponse.json(
        {
          error: "GitHub API rate limit exceeded",
          retryAfter: error.retryAfter,
          resetAt: new Date(error.resetTimestamp * 1000).toISOString(),
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(error.retryAfter),
          },
        }
      );
    }

    console.error("[sync-github] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
