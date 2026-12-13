import { NextRequest, NextResponse } from "next/server";
import { CORS_HEADERS } from "@/lib/form7004";
import { verifyPlatformBearerAuth } from "@/lib/platformAuth";
import {
  SUBSCRIBABLE_WEBHOOK_EVENTS,
  deletePlatformWebhookInDb,
  emitPlatformFilingWebhook,
  listPlatformWebhooksFromDb,
  normalizeSubscribedEvents,
  registerPlatformWebhookInDb,
  validateWebhookTargetUrl,
} from "@/lib/platformWebhooks";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/**
 * GET /api/v1/platform/webhooks
 * Lists registered outbound HTTPS webhooks and recent delivery audit logs for the authenticated org.
 */
export async function GET(request: NextRequest) {
  const auth = await verifyPlatformBearerAuth(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      {
        status: auth.status,
        headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
      }
    );
  }

  const data = await listPlatformWebhooksFromDb(auth.org.org_id);
  return NextResponse.json(
    {
      ok: true,
      org_id: auth.org.org_id,
      supported_events: SUBSCRIBABLE_WEBHOOK_EVENTS,
      webhooks: data.webhooks,
      recent_deliveries: data.recent_deliveries,
    },
    {
      status: 200,
      headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
    }
  );
}

/**
 * POST /api/v1/platform/webhooks
 * - Default: registers a new SSRF-validated HTTPS webhook endpoint and returns its signing secret ONCE.
 * - With `{ action: "test", webhook_id }`: sends a live signed `webhook.test` ping and logs delivery.
 */
export async function POST(request: NextRequest) {
  const auth = await verifyPlatformBearerAuth(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      {
        status: auth.status,
        headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
      }
    );
  }

  let body: {
    action?: "register" | "test";
    target_url?: unknown;
    events?: unknown;
    webhook_id?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", message: "Request body must be valid JSON." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  if (body.action === "test") {
    const webhookId =
      typeof body.webhook_id === "string" ? body.webhook_id.trim() : "";
    if (!webhookId) {
      return NextResponse.json(
        {
          ok: false,
          code: "MISSING_WEBHOOK_ID",
          message: "Provide webhook_id to dispatch a live webhook.test ping.",
        },
        { status: 422, headers: CORS_HEADERS }
      );
    }

    const summary = await emitPlatformFilingWebhook({
      orgId: auth.org.org_id,
      filingId: "sbx_ok_webhooktest",
      formNumber: "7004",
      event: "webhook.test",
      webhookIdFilter: webhookId,
      data: {
        status: "webhook_test",
        message: "Signed TaxHoss B2B webhook connectivity check.",
      },
    });

    if (summary.matched === 0) {
      return NextResponse.json(
        {
          ok: false,
          code: "WEBHOOK_NOT_FOUND",
          message: `No active webhook '${webhookId}' found for organization '${auth.org.org_id}'.`,
        },
        { status: 404, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: true, action: "test", ...summary },
      {
        status: 200,
        headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
      }
    );
  }

  if (auth.org.source !== "supabase") {
    return NextResponse.json(
      {
        ok: false,
        code: "PERSISTED_ORG_REQUIRED",
        message:
          "Webhook registration requires a persisted Supabase platform organization key (not dev_env fallback).",
      },
      { status: 403, headers: CORS_HEADERS }
    );
  }

  const targetUrl =
    typeof body.target_url === "string" ? body.target_url.trim() : "";
  const urlCheck = validateWebhookTargetUrl(targetUrl);
  if (!urlCheck.ok) {
    return NextResponse.json(
      { ok: false, code: "INVALID_TARGET_URL", message: urlCheck.reason },
      { status: 422, headers: CORS_HEADERS }
    );
  }

  const events = normalizeSubscribedEvents(body.events);
  if (events.length === 0) {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_EVENTS",
        message: `events must contain one or more of: ${SUBSCRIBABLE_WEBHOOK_EVENTS.join(", ")}.`,
      },
      { status: 422, headers: CORS_HEADERS }
    );
  }

  try {
    const created = await registerPlatformWebhookInDb({
      orgId: auth.org.org_id,
      targetUrl: urlCheck.normalizedUrl,
      events,
    });
    return NextResponse.json(
      {
        ok: true,
        ...created,
        notice:
          "Store signing_secret securely now — it is encrypted at rest and will not be displayed again. Verify incoming requests via X-TaxHoss-Signature: t=<unix>,v1=<hmac_sha256>.",
      },
      {
        status: 201,
        headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
      }
    );
  } catch (err) {
    console.error("[platform-webhooks] Failed to register webhook:", err);
    return NextResponse.json(
      {
        ok: false,
        code: "WEBHOOK_REGISTRATION_FAILED",
        message: "Could not register webhook endpoint right now.",
      },
      { status: 502, headers: CORS_HEADERS }
    );
  }
}

/**
 * DELETE /api/v1/platform/webhooks?webhook_id=wh_...
 * Deletes a registered webhook owned by the authenticated organization.
 */
export async function DELETE(request: NextRequest) {
  const auth = await verifyPlatformBearerAuth(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, code: auth.code, message: auth.message },
      {
        status: auth.status,
        headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
      }
    );
  }

  const webhookId = (
    request.nextUrl.searchParams.get("webhook_id") ?? ""
  ).trim();
  if (!webhookId) {
    return NextResponse.json(
      {
        ok: false,
        code: "MISSING_WEBHOOK_ID",
        message: "Pass ?webhook_id=wh_... to delete a webhook.",
      },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const deleted = await deletePlatformWebhookInDb(auth.org.org_id, webhookId);
  if (!deleted) {
    return NextResponse.json(
      {
        ok: false,
        code: "WEBHOOK_NOT_FOUND",
        message: `Webhook '${webhookId}' not found for organization '${auth.org.org_id}'.`,
      },
      { status: 404, headers: CORS_HEADERS }
    );
  }

  return NextResponse.json(
    { ok: true, deleted: true, webhook_id: webhookId },
    { status: 200, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } }
  );
}
