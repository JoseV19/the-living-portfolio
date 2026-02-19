import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/api/sync-github",
  "/api/analyze-repo",
  "/api/github-search",
]);

const isWebhookRoute = createRouteMatcher([
  "/api/webhooks/polar",
]);

// Check if Clerk is configured with real keys
const hasClerkKeys =
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.includes("REPLACE_ME");

// If Clerk is not configured, use a passthrough middleware
function passthroughMiddleware(req: NextRequest) {
  // Block dashboard access when Clerk is not configured
  if (isProtectedRoute(req)) {
    return NextResponse.json(
      { error: "Authentication not configured. Set Clerk keys in .env.local." },
      { status: 503 }
    );
  }
  return NextResponse.next();
}

const clerkHandler = clerkMiddleware(async (auth, req) => {
  // Webhook routes handle their own auth via signature verification
  if (isWebhookRoute(req)) return;
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export default hasClerkKeys ? clerkHandler : passthroughMiddleware;

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
