import fs from "fs";
import path from "path";
import type {
  Organization,
  OrgMember,
  OnboardingRepo,
} from "@/types/onboarding";

// ── File paths ───────────────────────────────────────────
const DATA_DIR = path.join(process.cwd(), "data");
const ORGS_PATH = path.join(DATA_DIR, "orgs.json");
const MEMBERS_PATH = path.join(DATA_DIR, "org-members.json");
const REPOS_PATH = path.join(DATA_DIR, "onboarding-repos.json");

// ── Generic helpers ──────────────────────────────────────
function ensureFile<T>(filePath: string, defaultValue: T): T {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2), "utf-8");
  }
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function saveFile<T>(filePath: string, data: T) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// ── Org CRUD ─────────────────────────────────────────────

function getOrgsStore(): Record<string, Organization> {
  return ensureFile(ORGS_PATH, {});
}

function saveOrgsStore(store: Record<string, Organization>) {
  saveFile(ORGS_PATH, store);
}

export function getOrgByUserId(userId: string): Organization | null {
  const store = getOrgsStore();
  // Check if user is an owner
  const owned = Object.values(store).find(
    (org) => org.owner_user_id === userId
  );
  if (owned) return owned;
  // Check if user is an active member
  const membersStore = getMembersStore();
  for (const orgId of Object.keys(membersStore)) {
    const member = membersStore[orgId]?.find(
      (m) => m.user_id === userId && m.status === "active"
    );
    if (member && store[orgId]) return store[orgId];
  }
  return null;
}

export function getOrgByOwnerId(userId: string): Organization | null {
  const store = getOrgsStore();
  return (
    Object.values(store).find((org) => org.owner_user_id === userId) ?? null
  );
}

export function createOrg(
  userId: string,
  name: string,
  githubOrg?: string
): Organization {
  const store = getOrgsStore();
  const id = `org-${Date.now().toString(36)}`;
  const now = new Date().toISOString();
  const org: Organization = {
    id,
    name,
    github_org: githubOrg ?? null,
    owner_user_id: userId,
    seats_purchased: 0,
    seats_used: 0,
    polar_customer_id: null,
    polar_subscription_id: null,
    created_at: now,
    updated_at: now,
  };
  store[id] = org;
  saveOrgsStore(store);
  return org;
}

export function updateOrg(
  orgId: string,
  updates: Partial<Organization>
): Organization {
  const store = getOrgsStore();
  if (!store[orgId]) throw new Error(`Org ${orgId} not found`);
  store[orgId] = {
    ...store[orgId],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  saveOrgsStore(store);
  return store[orgId];
}

// ── Members ──────────────────────────────────────────────

function getMembersStore(): Record<string, OrgMember[]> {
  return ensureFile(MEMBERS_PATH, {});
}

function saveMembersStore(store: Record<string, OrgMember[]>) {
  saveFile(MEMBERS_PATH, store);
}

export function getOrgMembers(orgId: string): OrgMember[] {
  const store = getMembersStore();
  return store[orgId] ?? [];
}

export function getMemberByUserId(
  orgId: string,
  userId: string
): OrgMember | null {
  const members = getOrgMembers(orgId);
  return members.find((m) => m.user_id === userId) ?? null;
}

export function addMember(
  orgId: string,
  member: Omit<OrgMember, "id" | "created_at">
): OrgMember {
  const store = getMembersStore();
  if (!store[orgId]) store[orgId] = [];
  const newMember: OrgMember = {
    ...member,
    id: `mem-${Date.now().toString(36)}`,
    created_at: new Date().toISOString(),
  };
  store[orgId].push(newMember);
  saveMembersStore(store);
  return newMember;
}

export function updateMember(
  orgId: string,
  memberId: string,
  updates: Partial<OrgMember>
): OrgMember {
  const store = getMembersStore();
  const members = store[orgId] ?? [];
  const idx = members.findIndex((m) => m.id === memberId);
  if (idx === -1) throw new Error(`Member ${memberId} not found`);
  members[idx] = { ...members[idx], ...updates };
  store[orgId] = members;
  saveMembersStore(store);
  return members[idx];
}

export function removeMember(orgId: string, memberId: string): void {
  const store = getMembersStore();
  const members = store[orgId] ?? [];
  store[orgId] = members.filter((m) => m.id !== memberId);
  saveMembersStore(store);
}

export function getMemberAccessibleRepos(
  orgId: string,
  userId: string
): OnboardingRepo[] {
  const repos = getOnboardingRepos(orgId);
  const orgsStore = getOrgsStore();
  const org = orgsStore[orgId];
  // Admin sees all
  if (org && org.owner_user_id === userId) return repos;
  // Member sees assigned only
  const member = getMemberByUserId(orgId, userId);
  if (!member) return [];
  return repos.filter((r) => member.assigned_repos.includes(r.id));
}

// ── Repos ────────────────────────────────────────────────

function getReposStore(): Record<string, OnboardingRepo[]> {
  return ensureFile(REPOS_PATH, {});
}

function saveReposStore(store: Record<string, OnboardingRepo[]>) {
  saveFile(REPOS_PATH, store);
}

export function getOnboardingRepos(orgId: string): OnboardingRepo[] {
  const store = getReposStore();
  return store[orgId] ?? [];
}

export function getOnboardingRepo(
  orgId: string,
  repoId: string
): OnboardingRepo | null {
  const repos = getOnboardingRepos(orgId);
  return repos.find((r) => r.id === repoId) ?? null;
}

export function addOnboardingRepo(
  orgId: string,
  repo: OnboardingRepo
): OnboardingRepo {
  const store = getReposStore();
  if (!store[orgId]) store[orgId] = [];
  store[orgId].push(repo);
  saveReposStore(store);
  return repo;
}

export function updateOnboardingRepo(
  orgId: string,
  repoId: string,
  updates: Partial<OnboardingRepo>
): OnboardingRepo {
  const store = getReposStore();
  const repos = store[orgId] ?? [];
  const idx = repos.findIndex((r) => r.id === repoId);
  if (idx === -1) throw new Error(`Repo ${repoId} not found`);
  repos[idx] = { ...repos[idx], ...updates, updated_at: new Date().toISOString() };
  store[orgId] = repos;
  saveReposStore(store);
  return repos[idx];
}

export function removeOnboardingRepo(orgId: string, repoId: string): void {
  const store = getReposStore();
  const repos = store[orgId] ?? [];
  store[orgId] = repos.filter((r) => r.id !== repoId);
  saveReposStore(store);
}

// ── Rate limit ───────────────────────────────────────────

export function canAnalyzeToday(repo: OnboardingRepo): boolean {
  if (!repo.analyzed_at) return true;
  const analyzedDate = new Date(repo.analyzed_at).toDateString();
  const today = new Date().toDateString();
  return analyzedDate !== today;
}
