import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/analytics/track
 *
 * Records a page view for a portfolio profile.
 * Uses daily rollup — upserts into the current day's row.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const profileId = body?.profile_id;

    if (!profileId || typeof profileId !== "string") {
      return NextResponse.json({ error: "Missing profile_id" }, { status: 400 });
    }

    const supabase = createServiceClient();
    const today = new Date().toISOString().split("T")[0];

    // Upsert: increment views for today's row
    // First try to update existing row
    const { data: existing } = await supabase
      .from("analytics")
      .select("id, views_count")
      .eq("profile_id", profileId)
      .eq("period_start", today)
      .single();

    if (existing) {
      await supabase
        .from("analytics")
        .update({ views_count: existing.views_count + 1 })
        .eq("id", existing.id);
    } else {
      await supabase.from("analytics").insert({
        profile_id: profileId,
        views_count: 1,
        unique_visitors: 1,
        period_start: today,
        period_end: today,
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Tracking failed" }, { status: 500 });
  }
}
