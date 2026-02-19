"use client";

import { useState } from "react";
import { AlertTriangle, CreditCard } from "lucide-react";
import { purchaseSeatAction } from "@/app/dashboard/onboarding-actions";

export default function SeatPurchaseBanner() {
  const [loading, setLoading] = useState(false);

  async function handlePurchase() {
    setLoading(true);
    try {
      const { checkoutUrl } = await purchaseSeatAction();
      window.location.href = checkoutUrl;
    } catch (err) {
      console.error("Failed to create checkout:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400" />
        <div className="flex-1">
          <p className="text-sm font-medium text-amber-300">
            You&apos;ve used all your seats
          </p>
          <p className="text-xs text-amber-400/70">
            Add a seat to invite more team members.
          </p>
        </div>
        <button
          onClick={handlePurchase}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 font-mono text-xs font-medium text-amber-300 transition-all hover:border-amber-500/60 hover:bg-amber-500/20 disabled:opacity-50"
        >
          <CreditCard className="h-3.5 w-3.5" />
          {loading ? "Loading..." : "Add Seat ($10/mo)"}
        </button>
      </div>
    </div>
  );
}
