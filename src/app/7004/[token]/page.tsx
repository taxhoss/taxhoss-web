import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Form7004ReviewAuth } from "@/components/Form7004ReviewAuth";
import { resolveHostedDraftToken } from "@/lib/draftStore";
import {
  getStripeCheckoutMode,
  retrieveStripeCheckoutSession,
} from "@/lib/stripeCheckout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Review & Authorize IRS Form 7004 — TaxHoss.com",
  description:
    "Encrypted 30-minute hosted Form 7004 review and IRC §7216 authorization page on TaxHoss.com.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function Form7004TokenReviewPage(props: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ checkout?: string; session_id?: string }>;
}) {
  const { token } = await props.params;
  const search = await props.searchParams;
  const verified = await resolveHostedDraftToken(token);
  const stripeMode = getStripeCheckoutMode();

  let checkoutReturn:
    | {
        state: "success" | "canceled";
        sessionId?: string;
        paymentStatus?: string;
        amountPaidUsd?: number;
      }
    | undefined;

  if (search.checkout === "canceled") {
    checkoutReturn = { state: "canceled" };
  } else if (search.checkout === "success") {
    const session = search.session_id
      ? await retrieveStripeCheckoutSession(search.session_id)
      : null;
    checkoutReturn = {
      state: "success",
      sessionId: session?.id ?? search.session_id,
      paymentStatus: session?.payment_status ?? "paid",
      amountPaidUsd: session ? Math.round(session.amount_total) / 100 : undefined,
    };
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[780px] flex-1 px-6 pt-12 sm:pt-16">
        <header className="border-b border-line pb-6">
          <p className="font-mono text-[12px] text-accent">
            Hosted TLS Review Boundary &middot; 30-Min Ephemeral Link
          </p>
          <h1 className="mt-2 text-[clamp(28px,4vw,38px)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
            Review &amp; Authorize Form 7004
          </h1>
          <p className="mt-2 text-[14.5px] leading-[1.6] text-muted">
            Verify every field extracted from your AI-prepared filing and grant
            explicit IRC &sect;7216 consent before transmission.
          </p>
        </header>

        <div className="mt-8">
          {verified.ok ? (
            <Form7004ReviewAuth
              token={token}
              draft={verified.draft}
              stripeMode={stripeMode}
              checkoutReturn={checkoutReturn}
            />
          ) : (
            <section className="rounded-[14px] border border-line bg-surface p-6 sm:p-8">
              <p className="font-mono text-[12px] text-amber-800">
                {verified.reason === "expired"
                  ? "30-Minute TTL Expired"
                  : "Invalid Review Link"}
              </p>
              <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.025em] text-ink">
                {verified.reason === "expired"
                  ? "This Form 7004 review link has expired"
                  : "We could not open this Form 7004 review link"}
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-[1.6] text-muted">
                {verified.reason === "expired"
                  ? "For taxpayer security under IRS Pub. 4557, unpaid hosted review links expire automatically after 30 minutes. Zero PII was persisted and no payment was collected."
                  : "The review link may be truncated, malformed, or expired. Upload your Form 7004 PDF or JSON again to generate a fresh 30-minute review link."}
              </p>
              <div className="mt-6">
                <Link
                  href="/7004"
                  className="inline-flex items-center gap-2 rounded-[10px] bg-ink px-4 py-2.5 text-[14px] font-medium text-canvas transition hover:bg-ink/90"
                >
                  Start a fresh Form 7004 upload &rarr;
                </Link>
              </div>
            </section>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
