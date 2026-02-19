import { NextResponse } from "next/server";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { updateOrg } from "@/lib/onboarding-store";
import type { Organization } from "@/types/onboarding";

function verifyWebhookSignature(
  payload: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expected)
  );
}

function getOrgById(orgId: string): Organization | null {
  const filePath = path.join(process.cwd(), "data", "orgs.json");
  if (!fs.existsSync(filePath)) return null;
  const store: Record<string, Organization> = JSON.parse(
    fs.readFileSync(filePath, "utf-8")
  );
  return store[orgId] ?? null;
}

export async function POST(request: Request) {
  try {
    const secret = process.env.POLAR_WEBHOOK_SECRET;
    if (!secret) {
      console.error("POLAR_WEBHOOK_SECRET not configured");
      return NextResponse.json({ error: "Not configured" }, { status: 500 });
    }

    const payload = await request.text();
    const signature = request.headers.get("x-polar-signature");

    if (!verifyWebhookSignature(payload, signature, secret)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const event = JSON.parse(payload);
    const eventType = event.type as string;

    switch (eventType) {
      case "order.paid": {
        const orgId = event.data?.external_customer_id as string | undefined;
        if (orgId) {
          const org = getOrgById(orgId);
          if (org) {
            updateOrg(orgId, {
              seats_purchased: org.seats_purchased + 1,
            });
          }
        }
        break;
      }

      case "subscription.canceled": {
        const orgId = event.data?.external_customer_id as string | undefined;
        if (orgId) {
          updateOrg(orgId, { polar_subscription_id: null });
        }
        break;
      }

      case "subscription.active": {
        const orgId = event.data?.external_customer_id as string | undefined;
        const subId = event.data?.id as string | undefined;
        if (orgId && subId) {
          updateOrg(orgId, { polar_subscription_id: subId });
        }
        break;
      }

      default:
        console.log(`Unhandled Polar event: ${eventType}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Polar webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
