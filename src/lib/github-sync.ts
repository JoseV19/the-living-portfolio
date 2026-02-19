import { clerkClient } from "@clerk/nextjs/server";
import { fetchUserRepos, extractTechStack } from "@/lib/github";
import type { Project } from "@/types/database";

/**
 * Fetches real GitHub repos for a Clerk user and converts them to Project[].
 * Returns null if GitHub is not connected or on error (caller should fallback to mock data).
 */
export async function fetchGitHubProjects(
  userId: string
): Promise<Project[] | null> {
  try {
    const clerk = await clerkClient();
    const user = await clerk.users.getUser(userId);

    // Find the GitHub OAuth account
    const githubAccount = user.externalAccounts?.find(
      (account) => account.provider === "oauth_github"
    );

    if (!githubAccount) return null;

    // Get the OAuth access token from Clerk
    const tokenResponse = await clerk.users.getUserOauthAccessToken(
      userId,
      "oauth_github"
    );

    const token = tokenResponse.data?.[0]?.token;
    if (!token) return null;

    // Fetch repos from GitHub
    const { repos } = await fetchUserRepos(token);

    // Convert to Project[] format
    const now = new Date().toISOString();
    const projects: Project[] = repos.map((repo, index) => ({
      id: `gh-${repo.id}`,
      profile_id: userId,
      github_repo_id: repo.id,
      name: repo.name,
      description: repo.description,
      homepage_url: repo.homepage,
      repo_url: repo.html_url,
      tech_stack: extractTechStack(repo.topics ?? []),
      language: repo.language,
      stars_count: repo.stargazers_count,
      forks_count: repo.forks_count,
      is_featured: index < 3, // Feature top 3 by default
      sort_order: index,
      last_sync: now,
      created_at: now,
      updated_at: now,
    }));

    return projects;
  } catch (error) {
    console.error("Failed to fetch GitHub repos:", error);
    return null;
  }
}
