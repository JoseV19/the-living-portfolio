import { Octokit } from "octokit";

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics: string[];
}

interface RateLimitInfo {
  remaining: number;
  reset: number; // Unix timestamp
}

const PORTFOLIO_TOPIC = "portfolio";
const MIN_STARS = 5;
const PER_PAGE = 100;

/**
 * Fetches all repos for the authenticated user, handling pagination.
 * Throws a typed error on rate limit so the caller can respond with Retry-After.
 */
export async function fetchUserRepos(accessToken: string): Promise<{
  repos: GitHubRepo[];
  rateLimit: RateLimitInfo;
}> {
  const octokit = new Octokit({ auth: accessToken });

  const repos: GitHubRepo[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const response = await octokit.rest.repos.listForAuthenticatedUser({
      sort: "updated",
      direction: "desc",
      per_page: PER_PAGE,
      page,
      type: "owner", // Only repos owned by the user, skip forks/collabs
    });

    // Check rate limit on every response
    const remaining = Number(response.headers["x-ratelimit-remaining"] ?? 0);
    const reset = Number(response.headers["x-ratelimit-reset"] ?? 0);

    if (remaining === 0) {
      const retryAfter = Math.max(reset - Math.floor(Date.now() / 1000), 1);
      throw new GitHubRateLimitError(retryAfter, reset);
    }

    repos.push(...(response.data as GitHubRepo[]));
    hasMore = response.data.length === PER_PAGE;
    page++;
  }

  // Rate limit info from the last request
  const lastRemaining = repos.length > 0 ? undefined : 0;

  return {
    repos,
    rateLimit: {
      remaining: lastRemaining ?? Number(repos.length),
      reset: 0,
    },
  };
}

/**
 * Filters repos: stars >= MIN_STARS OR has 'portfolio' topic.
 */
export function filterRelevantRepos(repos: GitHubRepo[]): GitHubRepo[] {
  return repos.filter(
    (repo) =>
      repo.stargazers_count >= MIN_STARS ||
      repo.topics.includes(PORTFOLIO_TOPIC)
  );
}

/**
 * Extracts a clean tech stack from repo topics.
 * Strips the 'portfolio' marker and normalizes casing.
 */
export function extractTechStack(topics: string[]): string[] {
  return topics
    .filter((t) => t !== PORTFOLIO_TOPIC)
    .map((t) =>
      t
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    );
}

// ── Custom Error ────────────────────────────────────────

export class GitHubRateLimitError extends Error {
  retryAfter: number;
  resetTimestamp: number;

  constructor(retryAfter: number, resetTimestamp: number) {
    super(`GitHub rate limit exceeded. Retry after ${retryAfter}s.`);
    this.name = "GitHubRateLimitError";
    this.retryAfter = retryAfter;
    this.resetTimestamp = resetTimestamp;
  }
}
