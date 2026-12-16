"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/**
 * Privacy-safe Vercel Web Analytics wrapper for TaxHoss.
 * Drops events on ephemeral 30-minute hosted filing draft routes (/7004/<token>,
 * /4868/<token>) so secret review tokens never appear in analytics logs.
 */
export function TaxHossAnalytics() {
  return (
    <Analytics
      beforeSend={(event: BeforeSendEvent) => {
        try {
          const { pathname } = new URL(event.url);
          if (/^\/(7004|4868)\/[^/]+/.test(pathname)) {
            return null;
          }
        } catch {
          // If URL parsing fails, drop rather than risking token leakage
          return null;
        }
        return event;
      }}
    />
  );
}
