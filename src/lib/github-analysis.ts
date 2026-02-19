import { Octokit } from "octokit";
import type { FileTreeNode, DependencyFile } from "@/types/onboarding";
import type { GitHubRepo } from "@/lib/github";

const DEPENDENCY_FILES = [
  "package.json",
  "Cargo.toml",
  "Gemfile",
  "requirements.txt",
  "pyproject.toml",
  "go.mod",
  "composer.json",
  "Pipfile",
  "build.gradle",
  "pom.xml",
  "Makefile",
  "Dockerfile",
  "docker-compose.yml",
  ".env.example",
];

export interface GitHubUser {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
  bio: string | null;
}

export async function fetchReadme(
  octokit: Octokit,
  owner: string,
  repo: string
): Promise<string | null> {
  try {
    const { data } = await octokit.rest.repos.getReadme({
      owner,
      repo,
      mediaType: { format: "raw" },
    });
    return data as unknown as string;
  } catch {
    return null;
  }
}

export async function fetchFileTree(
  octokit: Octokit,
  owner: string,
  repo: string,
  branch: string
): Promise<FileTreeNode[]> {
  try {
    const { data } = await octokit.rest.git.getTree({
      owner,
      repo,
      tree_sha: branch,
      recursive: "true",
    });
    return (data.tree ?? []).slice(0, 1000).map((item) => ({
      path: item.path ?? "",
      type: (item.type as "blob" | "tree") ?? "blob",
    }));
  } catch {
    return [];
  }
}

export async function fetchCommitMessages(
  octokit: Octokit,
  owner: string,
  repo: string
): Promise<string[]> {
  try {
    const commits = await octokit.paginate(
      octokit.rest.repos.listCommits,
      { owner, repo, per_page: 100 },
      (response, done) => {
        if (response.data.length >= 500) done();
        return response.data;
      }
    );
    return commits
      .slice(0, 500)
      .map((c) => c.commit?.message ?? "")
      .filter(Boolean);
  } catch {
    return [];
  }
}

export async function fetchDependencyFiles(
  octokit: Octokit,
  owner: string,
  repo: string,
  tree: FileTreeNode[]
): Promise<DependencyFile[]> {
  const treeSet = new Set(tree.map((n) => n.path));
  const toFetch = DEPENDENCY_FILES.filter((f) => treeSet.has(f));

  const results: DependencyFile[] = [];
  for (const filename of toFetch) {
    try {
      const { data } = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: filename,
        mediaType: { format: "raw" },
      });
      results.push({ filename, content: data as unknown as string });
    } catch {
      // skip missing files
    }
  }
  return results;
}

export async function searchGitHubUsers(
  octokit: Octokit,
  query: string
): Promise<GitHubUser[]> {
  const { data } = await octokit.rest.search.users({
    q: query,
    per_page: 10,
  });
  return data.items.map((u) => ({
    id: u.id,
    login: u.login,
    avatar_url: u.avatar_url,
    html_url: u.html_url,
    bio: (u as Record<string, unknown>).bio as string | null,
  }));
}

export async function fetchOrgRepos(
  octokit: Octokit,
  org: string
): Promise<GitHubRepo[]> {
  const { data } = await octokit.rest.repos.listForOrg({
    org,
    type: "all",
    sort: "updated",
    per_page: 100,
  });
  return data as unknown as GitHubRepo[];
}

export async function fetchRepoAnalysisData(
  token: string,
  owner: string,
  repo: string,
  branch: string
) {
  const octokit = new Octokit({ auth: token });

  const [readmeResult, treeResult, commitsResult] = await Promise.allSettled([
    fetchReadme(octokit, owner, repo),
    fetchFileTree(octokit, owner, repo, branch),
    fetchCommitMessages(octokit, owner, repo),
  ]);

  const readme =
    readmeResult.status === "fulfilled" ? readmeResult.value : null;
  const fileTree =
    treeResult.status === "fulfilled" ? treeResult.value : [];
  const commitMessages =
    commitsResult.status === "fulfilled" ? commitsResult.value : [];

  // Fetch dependency files using the tree
  const depFilesResult = await fetchDependencyFiles(
    octokit,
    owner,
    repo,
    fileTree
  );

  return {
    readme,
    fileTree,
    commitMessages,
    dependencyFiles: depFilesResult,
  };
}
