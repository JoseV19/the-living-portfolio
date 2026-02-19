"use server";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  createOrg,
  updateOrg,
  getOrgByOwnerId,
  getOrgByUserId,
  getOrgMembers,
  addMember,
  removeMember as removeStoreMember,
  updateMember,
  addOnboardingRepo,
  removeOnboardingRepo as removeStoreRepo,
  getOnboardingRepo,
  canAnalyzeToday,
} from "@/lib/onboarding-store";
import { createSeatCheckout } from "@/lib/polar";
import type { Organization, OrgMember, OnboardingRepo } from "@/types/onboarding";

// ── Org ──────────────────────────────────────────────────

export async function createOrgAction(
  name: string,
  githubOrg?: string
): Promise<Organization> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const existing = getOrgByOwnerId(userId);
  if (existing) throw new Error("You already have an organization");

  const org = createOrg(userId, name, githubOrg);
  revalidatePath("/dashboard/onboarding");
  return org;
}

export async function updateOrgAction(
  updates: Partial<Pick<Organization, "name" | "github_org">>
): Promise<Organization> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const org = getOrgByOwnerId(userId);
  if (!org) throw new Error("Organization not found");

  const updated = updateOrg(org.id, updates);
  revalidatePath("/dashboard/onboarding");
  return updated;
}

// ── Seats & Members ──────────────────────────────────────

export async function purchaseSeatAction(): Promise<{ checkoutUrl: string }> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const org = getOrgByOwnerId(userId);
  if (!org) throw new Error("Organization not found");

  const clerk = await clerkClient();
  const user = await clerk.users.getUser(userId);
  const email =
    user.emailAddresses?.[0]?.emailAddress ?? "unknown@example.com";

  const checkout = await createSeatCheckout(org.id, userId, email);
  return { checkoutUrl: checkout.url };
}

export async function addMemberAction(
  githubUsername: string,
  email: string | null,
  role: "admin" | "member"
): Promise<OrgMember> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const org = getOrgByOwnerId(userId);
  if (!org) throw new Error("Organization not found");

  if (org.seats_used >= org.seats_purchased) {
    throw new Error("No seats available. Purchase a seat first.");
  }

  const member = addMember(org.id, {
    org_id: org.id,
    user_id: null,
    github_username: githubUsername,
    email,
    role,
    status: "pending",
    assigned_repos: [],
    polar_seat_id: null,
    invited_at: new Date().toISOString(),
    joined_at: null,
  });

  updateOrg(org.id, { seats_used: org.seats_used + 1 });

  revalidatePath("/dashboard/onboarding/team");
  return member;
}

export async function removeMemberAction(memberId: string): Promise<void> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const org = getOrgByOwnerId(userId);
  if (!org) throw new Error("Organization not found");

  removeStoreMember(org.id, memberId);
  updateOrg(org.id, { seats_used: Math.max(0, org.seats_used - 1) });

  revalidatePath("/dashboard/onboarding/team");
}

export async function assignRepoToMemberAction(
  memberId: string,
  repoId: string
): Promise<void> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const org = getOrgByOwnerId(userId);
  if (!org) throw new Error("Organization not found");

  const members = getOrgMembers(org.id);
  const member = members.find((m) => m.id === memberId);
  if (!member) throw new Error("Member not found");

  if (!member.assigned_repos.includes(repoId)) {
    updateMember(org.id, memberId, {
      assigned_repos: [...member.assigned_repos, repoId],
    });
  }

  revalidatePath("/dashboard/onboarding/team");
}

export async function unassignRepoFromMemberAction(
  memberId: string,
  repoId: string
): Promise<void> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const org = getOrgByOwnerId(userId);
  if (!org) throw new Error("Organization not found");

  const members = getOrgMembers(org.id);
  const member = members.find((m) => m.id === memberId);
  if (!member) throw new Error("Member not found");

  updateMember(org.id, memberId, {
    assigned_repos: member.assigned_repos.filter((id) => id !== repoId),
  });

  revalidatePath("/dashboard/onboarding/team");
}

// ── Repos ────────────────────────────────────────────────

export async function addRepoAction(repoData: {
  github_repo_id: number;
  owner: string;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  topics: string[];
  default_branch: string;
}): Promise<OnboardingRepo> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const org = getOrgByOwnerId(userId);
  if (!org) throw new Error("Organization not found");

  const now = new Date().toISOString();
  const repo: OnboardingRepo = {
    id: `repo-${repoData.github_repo_id}`,
    org_id: org.id,
    github_repo_id: repoData.github_repo_id,
    owner: repoData.owner,
    name: repoData.name,
    full_name: repoData.full_name,
    description: repoData.description,
    html_url: repoData.html_url,
    language: repoData.language,
    topics: repoData.topics,
    default_branch: repoData.default_branch,
    analysis_status: "pending",
    analysis_error: null,
    analyzed_at: null,
    added_by_user_id: userId,
    readme_md: null,
    file_tree: [],
    dependency_files: [],
    commit_messages: [],
    analysis: null,
    created_at: now,
    updated_at: now,
  };

  const added = addOnboardingRepo(org.id, repo);
  revalidatePath("/dashboard/onboarding");
  return added;
}

export async function removeRepoAction(repoId: string): Promise<void> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const org = getOrgByOwnerId(userId);
  if (!org) throw new Error("Organization not found");

  removeStoreRepo(org.id, repoId);
  revalidatePath("/dashboard/onboarding");
}

export async function triggerAnalysisAction(
  repoId: string
): Promise<{ success: boolean; error?: string }> {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const org = getOrgByUserId(userId);
  if (!org) return { success: false, error: "Organization not found" };

  const repo = getOnboardingRepo(org.id, repoId);
  if (!repo) return { success: false, error: "Repo not found" };

  if (!canAnalyzeToday(repo)) {
    return {
      success: false,
      error: "Already analyzed today. Try again tomorrow.",
    };
  }

  // Trigger analysis via API (forward auth cookies so Clerk middleware passes)
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const cookieStore = cookies();
  const response = await fetch(`${baseUrl}/api/analyze-repo`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieStore.toString(),
    },
    body: JSON.stringify({ repoId }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    return { success: false, error: data.error ?? "Analysis failed" };
  }

  revalidatePath(`/dashboard/onboarding/repos/${repoId}`);
  return { success: true };
}
