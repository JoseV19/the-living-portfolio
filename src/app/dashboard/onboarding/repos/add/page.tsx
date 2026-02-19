import { auth, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Octokit } from "octokit";
import {
  getOrgByOwnerId,
  getOnboardingRepos,
} from "@/lib/onboarding-store";
import { fetchOrgRepos } from "@/lib/github-analysis";
import RepoSelector from "@/components/onboarding/RepoSelector";

export default async function AddRepoPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const org = getOrgByOwnerId(userId);
  if (!org) redirect("/dashboard/onboarding");

  // Get GitHub token
  let token: string | null = null;
  try {
    const clerk = await clerkClient();
    const tokenResponse = await clerk.users.getUserOauthAccessToken(
      userId,
      "oauth_github"
    );
    token = tokenResponse.data?.[0]?.token ?? null;
  } catch {
    // GitHub OAuth not connected
  }

  if (!token) {
    return (
      <div>
        <div className="mb-6">
          <Link
            href="/dashboard/onboarding"
            className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Onboarding
          </Link>
        </div>
        <div className="rounded-xl border-2 border-dashed border-border py-12 text-center">
          <p className="text-sm text-muted">
            Please connect your GitHub account to add repositories.
          </p>
        </div>
      </div>
    );
  }

  // Fetch repos from GitHub org or user
  type RepoItem = {
    id: number;
    name: string;
    full_name: string;
    description: string | null;
    html_url: string;
    language: string | null;
    topics: string[];
    default_branch: string;
    owner: { login: string };
  };
  let repos: RepoItem[] = [];

  const octokit = new Octokit({ auth: token });

  // Try org repos first, then fallback to user repos
  if (org.github_org) {
    try {
      const orgRepos = await fetchOrgRepos(octokit, org.github_org);
      repos = orgRepos.map((r) => ({
        id: r.id,
        name: r.name,
        full_name: r.full_name,
        description: r.description,
        html_url: r.html_url,
        language: r.language,
        topics: r.topics ?? [],
        default_branch: "main",
        owner: { login: r.full_name.split("/")[0] },
      }));
    } catch (error) {
      console.error("Failed to fetch org repos, falling back to user repos:", error);
    }
  }

  // Fallback: fetch user's own repos (works with minimal scopes)
  if (repos.length === 0) {
    try {
      const { data } = await octokit.rest.repos.listForAuthenticatedUser({
        sort: "updated",
        direction: "desc",
        per_page: 100,
      });
      repos = data.map((r) => ({
        id: r.id,
        name: r.name,
        full_name: r.full_name,
        description: r.description ?? null,
        html_url: r.html_url,
        language: r.language ?? null,
        topics: r.topics ?? [],
        default_branch: r.default_branch ?? "main",
        owner: { login: r.owner.login },
      }));
    } catch (error) {
      console.error("Failed to fetch user repos:", error);
    }
  }

  const existingRepos = getOnboardingRepos(org.id);
  const existingIds = existingRepos.map((r) => r.id);

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/dashboard/onboarding"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Onboarding
        </Link>
        <h1 className="font-mono text-2xl font-bold text-foreground">
          Add Repository
        </h1>
        <p className="mt-1 text-sm text-muted">
          Select repositories to add to your onboarding workspace.
        </p>
      </div>

      <RepoSelector availableRepos={repos} existingRepoIds={existingIds} />
    </div>
  );
}
