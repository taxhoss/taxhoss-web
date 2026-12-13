import { handleSchedule } from "@vercel/schedules";
import { getMefA2aConfig } from "@/lib/mefA2aClient";
import {
  runMefAckPollBatch,
  runMefTransmissionBatch,
} from "@/lib/mefWorker";

export const dynamic = "force-dynamic";

/**
 * Private Vercel Schedule handler (`mef-worker`, every 15 minutes).
 * Not publicly reachable — invoked exclusively by Vercel's scheduler via `schedule/v1beta`.
 *
 * Idempotency: Both batches rely on optimistic SQL state guards
 * (`status=eq.paid_queued` -> `transmitted_to_irs` -> `irs_accepted`/`irs_rejected`).
 */
export const POST = handleSchedule(async (metadata) => {
  const mefEnv = getMefA2aConfig().env;
  const [transmission, ackPoll] = await Promise.all([
    runMefTransmissionBatch(10),
    runMefAckPollBatch(20),
  ]);

  console.info(
    "[schedule:mef-worker]",
    JSON.stringify({
      executionId: metadata.executionId,
      scheduledAt: metadata.scheduledAt.toISOString(),
      mefEnv,
      transmitted: transmission.transmitted,
      transmitFailed: transmission.failed,
      ackAccepted: ackPoll.accepted,
      ackRejected: ackPoll.rejected,
      ackPending: ackPoll.pending,
    })
  );
});
