import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { Octokit } from "octokit";
import { searchGitHubUsers } from "@/lib/github-analysis";

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const q = url.searchParams.get("q");
  if (!q) {
    return NextResponse.json({ users: [] });
  }

  try {
    const clerk = await clerkClient();
    const tokenResponse = await clerk.users.getUserOauthAccessToken(
      userId,
      "oauth_github"
    );
    const token = tokenResponse.data?.[0]?.token;
    if (!token) {
      return NextResponse.json(
        { error: "GitHub not connected" },
        { status: 400 }
      );
    }

    const octokit = new Octokit({ auth: token });
    const users = await searchGitHubUsers(octokit, q);
    return NextResponse.json({ users });
  } catch (error) {
    console.error("GitHub search error:", error);
    return NextResponse.json(
      { error: "Search failed" },
      { status: 500 }
    );
  }
}
