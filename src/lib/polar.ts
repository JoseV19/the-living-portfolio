import { Polar } from "@polar-sh/sdk";

export const polar = new Polar({
  accessToken: process.env.POLAR_ACCESS_TOKEN!,
});

export async function createSeatCheckout(
  orgId: string,
  userId: string,
  email: string
) {
  const checkout = await polar.checkouts.create({
    products: [process.env.POLAR_PRODUCT_ID!],
    externalCustomerId: orgId,
    customerEmail: email,
    successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/onboarding/team?seat_added=true`,
  });
  return checkout;
}

export async function getActiveSubscription(orgId: string) {
  const pages = await polar.subscriptions.list({
    externalCustomerId: orgId,
    active: true,
    limit: 1,
  });
  for await (const page of pages) {
    const items = page.result.items;
    if (items.length > 0) return items[0];
  }
  return null;
}
