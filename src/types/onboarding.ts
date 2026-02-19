// ── Organization ─────────────────────────────────────────
export interface Organization {
  id: string;
  name: string;
  github_org: string | null;
  owner_user_id: string;
  seats_purchased: number;
  seats_used: number;
  polar_customer_id: string | null;
  polar_subscription_id: string | null;
  created_at: string;
  updated_at: string;
}

// ── Members ──────────────────────────────────────────────
export type MemberRole = "admin" | "member";
export type MemberStatus = "active" | "pending";

export interface OrgMember {
  id: string;
  org_id: string;
  user_id: string | null;
  github_username: string;
  email: string | null;
  role: MemberRole;
  status: MemberStatus;
  assigned_repos: string[];
  polar_seat_id: string | null;
  invited_at: string;
  joined_at: string | null;
  created_at: string;
}

// ── Repos ────────────────────────────────────────────────
export type AnalysisStatus = "pending" | "analyzing" | "complete" | "error";

export interface OnboardingRepo {
  id: string;
  org_id: string;
  github_repo_id: number;
  owner: string;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  topics: string[];
  default_branch: string;
  analysis_status: AnalysisStatus;
  analysis_error: string | null;
  analyzed_at: string | null;
  added_by_user_id: string;
  readme_md: string | null;
  file_tree: FileTreeNode[];
  dependency_files: DependencyFile[];
  commit_messages: string[];
  analysis: RepoAnalysis | null;
  created_at: string;
  updated_at: string;
}

// ── Analysis sub-types ───────────────────────────────────
export interface FileTreeNode {
  path: string;
  type: "blob" | "tree";
}

export interface DependencyFile {
  filename: string;
  content: string;
}

export interface RepoAnalysis {
  brief_description: string;
  setup_instructions: string;
  important_modules: ImportantModule[];
  commands: RepoCommand[];
  env_variables: EnvVariable[];
}

export interface ImportantModule {
  path: string;
  description: string;
  files: string[];
}

export interface RepoCommand {
  label: string;
  command: string;
  note?: string;
}

export interface EnvVariable {
  name: string;
  description: string;
  required: boolean;
  example?: string;
}
