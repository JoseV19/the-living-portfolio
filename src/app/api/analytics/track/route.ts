import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/analytics/track
 *
 * Records a page view for a portfolio profile.
 * TODO: persist to database when ready
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const profileId = body?.profile_id;

    if (!profileId || typeof profileId !== "string") {
      return NextResponse.json({ error: "Missing profile_id" }, { status: 400 });
    }

    // No-op for now — tracking accepted but not persisted
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Tracking failed" }, { status: 500 });
  }
}
