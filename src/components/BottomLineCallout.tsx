import Image from "next/image";
import { SITE_CONFIG } from "@/lib/config";

interface BottomLineCalloutProps {
  text: string;
  label?: string;
  className?: string;
}

export function BottomLineCallout({
  text,
  label = "Bottom line",
  className = "",
}: BottomLineCalloutProps) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-[10px] border border-line bg-surface/75 px-3.5 py-2.5 text-[13.5px] leading-[1.55] text-ink/85 sm:items-center ${className}`}
    >
      <Image
        src="/images/james-speroni.jpg"
        alt={SITE_CONFIG.reviewer.displayTitle}
        width={28}
        height={28}
        className="mt-0.5 h-7 w-7 shrink-0 rounded-full object-cover object-top ring-1 ring-line sm:mt-0"
      />
      <p className="m-0">
        <strong className="font-semibold text-ink">{label}:</strong> {text}
      </p>
    </div>
  );
}
