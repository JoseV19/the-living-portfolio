import { NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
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
 * Syncs the authenticated user's GitHub repos.
 * - Requires Clerk session with GitHub OAuth token
 * - Filters repos: >=5 stars OR topic "portfolio"
 * - Returns the synced repos as JSON (stateless)
 */
export async function POST() {
  try {
    // 1. Authenticate via Clerk
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Get GitHub OAuth token from Clerk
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

    // 3. Fetch & filter GitHub repos
    const { repos } = await fetchUserRepos(accessToken);
    const relevant = filterRelevantRepos(repos);

    if (relevant.length === 0) {
      return NextResponse.json({
        synced: 0,
        message:
          'No repos matched. Star repos (>=5) or add the "portfolio" topic.',
      });
    }

    // 4. Return synced repos (stateless — no DB persistence yet)
    const syncedRepos = relevant.map((repo) => ({
      name: repo.name,
      description: repo.description,
      homepage_url: repo.homepage,
      repo_url: repo.html_url,
      tech_stack: extractTechStack(repo.topics),
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      is_featured: repo.topics.includes("portfolio"),
    }));

    return NextResponse.json({
      synced: syncedRepos.length,
      repos: syncedRepos,
    });
  } catch (error) {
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
