import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";

interface ReviewerBannerProps {
  lastReviewed?: string;
  className?: string;
}

export function ReviewerBanner({
  lastReviewed = SITE_CONFIG.reviewer.lastReviewed,
  className = "mt-7",
}: ReviewerBannerProps) {
  return (
    <aside
      aria-label="CPA technical review"
      className={`flex items-start justify-center gap-3 rounded-[10px] border border-line bg-card px-3.5 py-3 text-left shadow-[0_1px_2px_rgba(20,20,19,0.03)] sm:items-center sm:gap-3.5 sm:px-4 ${className}`}
    >
      <Image
        src="/images/james-speroni.jpg"
        alt={SITE_CONFIG.reviewer.displayTitle}
        width={44}
        height={44}
        className="h-11 w-11 shrink-0 rounded-full object-cover object-top ring-1 ring-line"
      />
      <div className="text-[13.5px] leading-[1.45] sm:text-[14.5px]">
        <p className="text-ink">
          Reviewed for accuracy by{" "}
          <Link
            href="/about"
            className="font-semibold text-accent underline-offset-4 hover:underline"
          >
            {SITE_CONFIG.reviewer.displayTitle}
          </Link>{" "}
          <span className="text-muted">
            &middot; {SITE_CONFIG.reviewer.displayCredential}
          </span>
        </p>
        <p className="mt-0.5 text-[12.5px] text-muted sm:text-[13px]">
          Last reviewed {lastReviewed}
        </p>
      </div>
    </aside>
  );
}
