import Link from "next/link";
import { SITE_CONFIG } from "@/lib/config";

interface ReviewerBannerProps {
  lastReviewed?: string;
  className?: string;
}

export function ReviewerBanner({
  lastReviewed = SITE_CONFIG.reviewer.lastReviewed,
  className = "mt-8",
}: ReviewerBannerProps) {
  return (
    <aside
      aria-label="CPA technical review"
      className={`flex items-center justify-center gap-3.5 rounded-[10px] border border-line bg-surface/75 px-4 py-3 text-left ${className}`}
    >
      <span
        aria-hidden="true"
        className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-[13px] font-semibold tracking-[-0.04em] text-canvas"
      >
        JS
        <span className="absolute right-[4px] top-[4px] h-[6px] w-[6px] rounded-full bg-accent" />
      </span>
      <div className="text-[13.5px] leading-[1.45] sm:text-[14.5px]">
        <p className="text-ink">
          Reviewed for accuracy by{" "}
          <Link
            href="/mef-security-and-privacy"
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
