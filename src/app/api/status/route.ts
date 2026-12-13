import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/lib/config";
import { hasDedicatedFilingEncryptionKey } from "@/lib/cryptoEnvelope";
import { FORM_4868_PRICE_USD } from "@/lib/form4868";
import { CORS_HEADERS } from "@/lib/form7004";
import { getMefA2aConfig } from "@/lib/mefA2aClient";
import { getStripeCheckoutMode } from "@/lib/stripeCheckout";
import {
  getPiiRetentionDays,
  isDbPersistenceEnabled,
} from "@/lib/supabaseFilings";

export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  const mefConfig = getMefA2aConfig();
  const stripeMode = getStripeCheckoutMode();
  const dbEnabled = isDbPersistenceEnabled();
  const productionMefLive = mefConfig.env === "production";

  return NextResponse.json(
    {
      service: SITE_CONFIG.name,
      status: "operational",
      checked_at: new Date().toISOString(),
      compliance: {
        irs_pub_3112_status: productionMefLive
          ? "authorized_irs_efile_provider"
          : "pre_launch_pending_irs_mef_certification",
        irs_mef_transmission_active: productionMefLive,
        mef_environment: mefConfig.env,
        stripe_checkout_mode: stripeMode,
        encrypted_db_persistence: dbEnabled,
        dedicated_filing_encryption_key: hasDedicatedFilingEncryptionKey(),
        pii_retention_days: getPiiRetentionDays(),
        not_a_paid_preparer_statute: "IRC §7701(a)(36)",
        consent_statute: "IRC §7216",
        data_safeguards: "IRS Pub. 4557",
      },
      products: [
        {
          form: "Form 7004",
          scope: "Federal business extensions (Form 1065 Code 09, Form 1120-S Code 25, Form 1120 Code 12)",
          price_usd: SITE_CONFIG.priceUsd,
          subscription_required: false,
          intake_url: `${SITE_CONFIG.url}/7004`,
          sandbox_live: true,
          production_mef_live: productionMefLive,
        },
        {
          form: "Form 4868",
          scope: "Federal individual & Single-Member LLC (Schedule C) extensions (hosted TLS SSN isolation)",
          price_usd: FORM_4868_PRICE_USD,
          subscription_required: false,
          intake_url: `${SITE_CONFIG.url}/4868`,
          sandbox_live: true,
          production_mef_live: false,
        },
      ],
      components: [
        {
          name: "Form 7004 Stateless Validator & PDF/JSON Parser",
          endpoint: "/api/v1/7004/validate",
          status: "operational",
        },
        {
          name: "Form 4868 Stateless Validator & Hosted-SSN Flow",
          endpoint: "/api/v1/4868/validate",
          status: "operational",
        },
        {
          name: "Streamable HTTP MCP Server",
          endpoint: "/api/mcp",
          status: "operational",
        },
        {
          name: "IRS Form 7004 MeF XML Generator & ATS ZIP Packager",
          endpoint: "/api/v1/7004/xml",
          status: "operational",
        },
        {
          name: "Hosted 30-Min Review & IRC §7216 Authorization",
          endpoint: "/7004",
          status: "operational",
        },
        {
          name: "Live IRS MeF Production Transmission",
          endpoint: "IRS MeF A2A",
          status: productionMefLive ? "operational" : "pending_irs_certification",
        },
      ],
      trust_links: {
        about_cpa: `${SITE_CONFIG.url}/about`,
        security_and_privacy: `${SITE_CONFIG.url}/mef-security-and-privacy`,
        refund_policy: `${SITE_CONFIG.url}/refund-policy`,
        support: `${SITE_CONFIG.url}/support`,
        status_page: `${SITE_CONFIG.url}/status`,
        penalty_calculator: `${SITE_CONFIG.url}/penalty-calculator`,
      },
    },
    {
      status: 200,
      headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
    }
  );
}
