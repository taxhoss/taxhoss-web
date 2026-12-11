import { NextRequest, NextResponse } from "next/server";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_ENTITY_TYPES = new Set([
  "1065",
  "1120-S",
  "1120",
  "ai_agent_builder",
  "developer",
  "pro",
]);

interface WaitlistPayload {
  email?: string;
  entityType?: string;
  source?: string;
  platformNote?: string;
}

export async function POST(request: NextRequest) {
  let body: WaitlistPayload;
  try {
    body = (await request.json()) as WaitlistPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const entityType = ALLOWED_ENTITY_TYPES.has(body.entityType ?? "")
    ? body.entityType!
    : "1065";
  const rawSource = (body.source ?? "web").trim().replace(/[^\w.:-]/g, "");
  const cleanPlatformNote = (body.platformNote ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 36);
  const source = (
    cleanPlatformNote ? `${rawSource}:${cleanPlatformNote}` : rawSource || "web"
  ).slice(0, 64);

  if (!EMAIL_REGEX.test(email) || email.length > 254) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resendApiKey = process.env.RESEND_API_KEY;
  const resendAudienceId = process.env.RESEND_AUDIENCE_ID;

  // Adapter 1: Supabase REST insert (supports both new sb_secret_... keys and legacy service_role JWTs)
  if (supabaseUrl && supabaseKey) {
    const supabaseHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      apikey: supabaseKey,
      Prefer: "resolution=ignore-duplicates",
    };
    if (supabaseKey.startsWith("eyJ")) {
      supabaseHeaders.Authorization = `Bearer ${supabaseKey}`;
    }

    const res = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/waitlist_signups`, {
      method: "POST",
      headers: supabaseHeaders,
      body: JSON.stringify({
        email,
        entity_type: entityType,
        source,
      }),
    });

    if (!res.ok) {
      const detail = await res.text();
      console.error("[waitlist] Supabase insert failed:", res.status, detail);
      return NextResponse.json(
        { ok: false, error: "Could not save your signup right now. Please try again." },
        { status: 502 }
      );
    }
  }

  // Adapter 2: Resend Audience contact sync (optional)
  if (resendApiKey && resendAudienceId) {
    const res = await fetch(
      `https://api.resend.com/audiences/${encodeURIComponent(resendAudienceId)}/contacts`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          email,
          unsubscribed: false,
        }),
      }
    );

    if (!res.ok) {
      const detail = await res.text();
      console.error("[waitlist] Resend audience sync failed:", res.status, detail);
    }
  }

  // Local / preview fallback when neither Supabase nor Resend env vars are configured yet
  if (!supabaseUrl && !resendApiKey) {
    console.info("[waitlist] Dev stub signup received:", {
      email,
      entityType,
      source,
      receivedAt: new Date().toISOString(),
    });
  }

  const isAgentBuilder =
    entityType === "ai_agent_builder" || entityType === "developer";

  return NextResponse.json({
    ok: true,
    message: isAgentBuilder
      ? "You're on the TaxHoss AI Agent & Platform early access list. We'll reach out with self-serve API keys, prepaid credits, and MeF launch updates."
      : "You're on the TaxHoss.com waitlist! We'll notify you as soon as IRS MeF certification is live.",
  });
}
