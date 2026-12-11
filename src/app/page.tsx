import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <SiteHeader />

      <main className="flex flex-1 items-center justify-center px-6">
        <h1 className="max-w-[780px] text-center text-balance text-[clamp(36px,6vw,64px)] font-semibold leading-[1.06] tracking-[-0.045em] text-ink">
          Tax Transmission Hub for AI Agents
        </h1>
      </main>

      <SiteFooter minimal />
    </div>
  );
}
