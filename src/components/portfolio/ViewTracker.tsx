"use client";

import { useEffect } from "react";

interface ViewTrackerProps {
  profileId: string;
}

/**
 * Client component that fires a single view-tracking beacon on mount.
 * Uses sendBeacon for non-blocking, reliable tracking.
 */
export default function ViewTracker({ profileId }: ViewTrackerProps) {
  useEffect(() => {
    const payload = JSON.stringify({ profile_id: profileId });
    const sent = navigator.sendBeacon?.("/api/analytics/track", payload);

    // Fallback for browsers without sendBeacon
    if (!sent) {
      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {
        // Silently fail — analytics should never break the page
      });
    }
  }, [profileId]);

  return null;
}
