import { handleSchedule } from "@vercel/schedules";
import { purgeExpiredFilingDraftsInDb } from "@/lib/supabaseFilings";

export const dynamic = "force-dynamic";

/**
 * Private Vercel Schedule handler (`purge-expired-drafts`, hourly).
 * Invokes `public.purge_expired_filing_drafts()` to permanently delete unconsumed
 * 30-minute hosted drafts per TaxHoss's IRS Pub. 4557 data-minimization policy.
 */
export const POST = handleSchedule(async (metadata) => {
  const result = await purgeExpiredFilingDraftsInDb();

  console.info(
    "[schedule:purge-expired-drafts]",
    JSON.stringify({
      executionId: metadata.executionId,
      scheduledAt: metadata.scheduledAt.toISOString(),
      purged: result.purged,
      skipped: result.skipped,
    })
  );
});
