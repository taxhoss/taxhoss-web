import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getMefA2aConfig } from "@/lib/mefA2aClient";
import {
  runAtsDryRunPipeline,
  runMefAckPollBatch,
  runMefTransmissionBatch,
} from "@/lib/mefWorker";
import {
  purgeExpiredFilingDraftsInDb,
  purgeExpiredFilingPiiInDb,
} from "@/lib/supabaseFilings";

function verifyWorkerAuth(request: NextRequest):
  | { ok: true }
  | { ok: false; status: 401 | 503; error: string } {
  const expectedSecret = (
    process.env.MEF_WORKER_SECRET ||
    process.env.CRON_SECRET ||
    ""
  ).trim();

  if (!expectedSecret) {
    return {
      ok: false,
      status: 503,
      error:
        "MEF_WORKER_SECRET (or CRON_SECRET) is not configured on this server.",
    };
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const provided = match ? match[1].trim() : "";
  if (!provided) {
    return { ok: false, status: 401, error: "Missing Bearer authorization token." };
  }

  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expectedSecret, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, status: 401, error: "Invalid worker authorization token." };
  }

  return { ok: true };
}

/**
 * Scheduled cron hook (e.g. Vercel Cron every 2–5 minutes):
 * Transmits `paid_queued` filings and polls `GetAck` for `transmitted_to_irs` filings.
 */
export async function GET(request: NextRequest) {
  const auth = verifyWorkerAuth(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const [transmission, ackPoll, draftPurge, piiPurge] = await Promise.all([
      runMefTransmissionBatch(10),
      runMefAckPollBatch(20),
      purgeExpiredFilingDraftsInDb(),
      purgeExpiredFilingPiiInDb(),
    ]);
    return NextResponse.json(
      {
        ok: true,
        mef_env: getMefA2aConfig().env,
        ran_at: new Date().toISOString(),
        transmission,
        ack_poll: ackPoll,
        draft_purge: draftPurge,
        pii_purge: piiPurge,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[mef-worker] Scheduled run failed:", err);
    return NextResponse.json(
      { ok: false, error: "MEF_WORKER_RUN_FAILED" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

/**
 * Manual / ops worker trigger supporting targeted stages and stateless ATS dry-runs.
 */
export async function POST(request: NextRequest) {
  const auth = verifyWorkerAuth(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: {
    action?:
      | "transmit"
      | "poll_acks"
      | "purge_drafts"
      | "purge_pii"
      | "run_all"
      | "dry_run_ats";
    limit?: number;
    ats_scenario_id?: string;
    ack_scenario?: "accepted" | "reject_name_control" | "reject_duplicate_ein";
  } = {};

  try {
    body = (await request.json()) as typeof body;
  } catch {
    // Allow empty body -> default run_all
  }

  const action = body.action ?? "run_all";
  const limit = typeof body.limit === "number" ? body.limit : undefined;

  try {
    if (action === "dry_run_ats") {
      const result = await runAtsDryRunPipeline({
        atsScenarioId: body.ats_scenario_id,
        ackScenario: body.ack_scenario,
      });
      return NextResponse.json(result, {
        status: result.ok ? 200 : 422,
        headers: { "Cache-Control": "no-store" },
      });
    }

    if (action === "transmit") {
      const transmission = await runMefTransmissionBatch(limit ?? 10);
      return NextResponse.json(
        { ok: true, action, transmission },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (action === "poll_acks") {
      const ack_poll = await runMefAckPollBatch(limit ?? 20);
      return NextResponse.json(
        { ok: true, action, ack_poll },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (action === "purge_drafts") {
      const draft_purge = await purgeExpiredFilingDraftsInDb();
      return NextResponse.json(
        { ok: true, action, draft_purge },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    if (action === "purge_pii") {
      const pii_purge = await purgeExpiredFilingPiiInDb();
      return NextResponse.json(
        { ok: true, action, pii_purge },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    const transmission = await runMefTransmissionBatch(limit ?? 10);
    const ack_poll = await runMefAckPollBatch(limit ?? 20);
    const draft_purge = await purgeExpiredFilingDraftsInDb();
    const pii_purge = await purgeExpiredFilingPiiInDb();
    return NextResponse.json(
      {
        ok: true,
        action: "run_all",
        mef_env: getMefA2aConfig().env,
        transmission,
        ack_poll,
        draft_purge,
        pii_purge,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[mef-worker] Action failed:", action, err);
    return NextResponse.json(
      { ok: false, error: "MEF_WORKER_ACTION_FAILED" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
