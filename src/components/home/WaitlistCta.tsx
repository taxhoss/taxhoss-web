import { WaitlistForm } from "@/components/WaitlistForm";

export function WaitlistCta() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="mx-auto mt-32 max-w-[1200px] px-6"
    >
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface px-6 py-20 text-center sm:px-12">
        <div aria-hidden="true" className="th-hairline-top absolute inset-x-0 top-0 h-px" />
        <h2
          id="cta-heading"
          className="th-display-gradient mx-auto max-w-[720px] text-balance font-serif text-[clamp(40px,6vw,72px)] leading-[1] tracking-[-0.01em]"
        >
          Tax filing, reimagined for agents
        </h2>
        <p className="mx-auto mt-5 max-w-[460px] text-pretty text-[16px] leading-relaxed text-muted">
          Join the early access list. We&apos;ll notify you once IRS MeF
          certification is live &mdash; ahead of the March 15 deadline.
        </p>
        <div className="mt-10">
          <WaitlistForm />
        </div>
      </div>
    </section>
  );
}
