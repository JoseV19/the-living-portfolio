import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import {
  getOrgByUserId,
  getOnboardingRepo,
  getMemberAccessibleRepos,
  canAnalyzeToday,
} from "@/lib/onboarding-store";
import RepoDetailTabs from "@/components/onboarding/RepoDetailTabs";
import AnalyzeButton from "@/components/onboarding/AnalyzeButton";
import AnalysisLoading from "@/components/onboarding/AnalysisLoading";

export default async function RepoDetailPage({
  params,
}: {
  params: Promise<{ repoId: string }>;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { repoId } = await params;

  const org = getOrgByUserId(userId);
  if (!org) redirect("/dashboard/onboarding");

  // Verify access
  const accessible = getMemberAccessibleRepos(org.id, userId);
  const repo = accessible.find((r) => r.id === repoId);
  if (!repo) notFound();

  const isAdmin = org.owner_user_id === userId;
  const fullRepo = getOnboardingRepo(org.id, repoId);
  if (!fullRepo) notFound();

  const alreadyAnalyzed = !canAnalyzeToday(fullRepo);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/dashboard/onboarding"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Onboarding
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-mono text-2xl font-bold text-foreground">
              {fullRepo.full_name}
            </h1>
            {fullRepo.description && (
              <p className="mt-1 text-sm text-muted">{fullRepo.description}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <a
              href={fullRepo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs text-muted transition-all hover:text-foreground"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              GitHub
            </a>
            {isAdmin && (
              <AnalyzeButton
                repoId={fullRepo.id}
                alreadyAnalyzedToday={alreadyAnalyzed}
              />
            )}
          </div>
        </div>
      </div>

      {/* Content based on status */}
      {fullRepo.analysis_status === "pending" && (
        <div className="rounded-xl border-2 border-dashed border-border p-12 text-center">
          <p className="mb-4 text-sm text-muted">
            This repo hasn&apos;t been analyzed yet.
          </p>
          {isAdmin && (
            <AnalyzeButton
              repoId={fullRepo.id}
              alreadyAnalyzedToday={alreadyAnalyzed}
            />
          )}
        </div>
      )}

      {fullRepo.analysis_status === "analyzing" && <AnalysisLoading />}

      {fullRepo.analysis_status === "error" && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-6 text-center">
          <p className="text-sm text-red-400">
            Analysis failed: {fullRepo.analysis_error ?? "Unknown error"}
          </p>
          {isAdmin && (
            <div className="mt-4">
              <AnalyzeButton
                repoId={fullRepo.id}
                alreadyAnalyzedToday={alreadyAnalyzed}
              />
            </div>
          )}
        </div>
      )}

      {fullRepo.analysis_status === "complete" && fullRepo.analysis && (
        <div>
          {fullRepo.analysis.brief_description && (
            <p className="mb-6 rounded-lg border border-border bg-card p-4 text-sm text-muted">
              {fullRepo.analysis.brief_description}
            </p>
          )}
          <RepoDetailTabs repo={fullRepo} />
        </div>
      )}
    </div>
  );
}
