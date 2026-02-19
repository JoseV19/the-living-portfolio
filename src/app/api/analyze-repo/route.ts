import { auth } from "@clerk/nextjs/server";
import { clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { generateObject } from "ai";
import { gateway } from "@ai-sdk/gateway";
import { z } from "zod";
import {
  getOrgByUserId,
  getOnboardingRepo,
  updateOnboardingRepo,
  canAnalyzeToday,
} from "@/lib/onboarding-store";
import { fetchRepoAnalysisData } from "@/lib/github-analysis";
import { buildAnalysisPrompt } from "@/lib/ai-prompt";

export const maxDuration = 120;

const analysisSchema = z.object({
  brief_description: z.string(),
  setup_instructions: z.string(),
  important_modules: z.array(
    z.object({
      path: z.string(),
      description: z.string(),
      files: z.array(z.string()),
    })
  ),
  commands: z.array(
    z.object({
      label: z.string(),
      command: z.string(),
      note: z.string().optional(),
    })
  ),
  env_variables: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
      required: z.boolean(),
      example: z.string().optional(),
    })
  ),
});

export async function POST(request: Request) {
  try {
    console.log("Received analysis request");

    const { userId } = await auth();
    if (!userId) {
      console.log("Unauthorized request");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { repoId } = await request.json();
    if (!repoId) {
      console.log("Missing repoId in request");

      return NextResponse.json(
        { error: "repoId is required" },
        { status: 400 }
      );
    }

    // Get org and verify admin
    const org = getOrgByUserId(userId);
    if (!org) {
      return NextResponse.json(
        { error: "Organization not found" },
        { status: 404 }
      );
    }

    if (org.owner_user_id !== userId) {
      return NextResponse.json(
        { error: "Only admins can trigger analysis" },
        { status: 403 }
      );
    }

    // Get repo
    const repo = getOnboardingRepo(org.id, repoId);
    if (!repo) {
      return NextResponse.json({ error: "Repo not found" }, { status: 404 });
    }

    // Rate limit check
    if (!canAnalyzeToday(repo)) {
      return NextResponse.json(
        { error: "This repo has already been analyzed today. Try again tomorrow." },
        { status: 429 }
      );
    }

    // Mark as analyzing
    updateOnboardingRepo(org.id, repoId, { analysis_status: "analyzing" });

    // Get GitHub token from Clerk
    let token: string | undefined;
    try {
      const clerk = await clerkClient();
      const tokenResponse = await clerk.users.getUserOauthAccessToken(
        userId,
        "oauth_github"
      );
      token = tokenResponse.data?.[0]?.token;
    } catch {
      // GitHub OAuth not connected
    }
    if (!token) {
      updateOnboardingRepo(org.id, repoId, {
        analysis_status: "error",
        analysis_error: "GitHub token not found. Please reconnect GitHub.",
      });
      return NextResponse.json(
        { error: "GitHub token not available" },
        { status: 400 }
      );
    }

    // Fetch repo data
    const data = await fetchRepoAnalysisData(
      token,
      repo.owner,
      repo.name,
      repo.default_branch
    );

    // Update raw data
    updateOnboardingRepo(org.id, repoId, {
      readme_md: data.readme,
      file_tree: data.fileTree,
      dependency_files: data.dependencyFiles,
      commit_messages: data.commitMessages,
    });

    // Build prompt and generate analysis
    const prompt = buildAnalysisPrompt(repo, data);
    const { object: analysis } = await generateObject({
      model: gateway("deepseek/deepseek-v3.2"),
      schema: analysisSchema,
      prompt,
    });

    // Save result
    updateOnboardingRepo(org.id, repoId, {
      analysis,
      analysis_status: "complete",
      analysis_error: null,
      analyzed_at: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, analysis });
  } catch (error) {
    console.error("Analysis error:", error);

    // Try to mark repo as error
    try {
      const { userId } = await auth();
      if (userId) {
        const org = getOrgByUserId(userId);
        const body = await request.clone().json().catch(() => ({}));
        if (org && body.repoId) {
          updateOnboardingRepo(org.id, body.repoId, {
            analysis_status: "error",
            analysis_error:
              error instanceof Error ? error.message : "Unknown error",
          });
        }
      }
    } catch {
      // ignore cleanup errors
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    console.log("Returning error response:", message);

    return NextResponse.json(
      { error: `Analysis failed: ${message}` },
      { status: 500 }
    );
  }
}
