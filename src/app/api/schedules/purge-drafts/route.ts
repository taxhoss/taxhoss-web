import { handleSchedule } from "@vercel/schedules";
import {
  purgeExpiredFilingDraftsInDb,
  purgeExpiredFilingPiiInDb,
} from "@/lib/supabaseFilings";

export const dynamic = "force-dynamic";

/**
 * Private Vercel Schedule handler (`purge-expired-drafts`, hourly).
 * Enforces TaxHoss's IRS Pub. 4557 data-minimization policy:
 * 1. Permanently deletes unconsumed hosted drafts past their 30-minute TTL.
 * 2. Scrubs raw SSN/EIN MeF XML & redacts aged terminal filings past the 30-day retention window.
 */
export const POST = handleSchedule(async (metadata) => {
  const [draftResult, piiResult] = await Promise.all([
    purgeExpiredFilingDraftsInDb(),
    purgeExpiredFilingPiiInDb(),
  ]);

  console.info(
    "[schedule:purge-expired-drafts]",
    JSON.stringify({
      executionId: metadata.executionId,
      scheduledAt: metadata.scheduledAt.toISOString(),
      draftsPurged: draftResult.purged,
      piiPayloadsRedacted: piiResult.payloads_redacted,
      piiXmlPurged: piiResult.xml_records_purged,
      retentionDays: piiResult.retention_days,
    })
  );
});
