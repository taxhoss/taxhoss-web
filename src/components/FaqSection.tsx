import {
  FaqAccordion,
  type FaqItem,
  type FaqLink,
  type SupportStatus,
} from "@/components/FaqAccordion";

export type { FaqItem, FaqLink, SupportStatus };

interface FaqSectionProps {
  id?: string;
  heading?: string;
  items: FaqItem[];
  defaultOpenIndices?: number[];
  expandSignal?: { mode: "expand" | "collapse"; version: number } | null;
  emitJsonLd?: boolean;
  className?: string;
}

export function FaqSection({
  id = "faq",
  heading = "Frequently asked questions",
  items,
  defaultOpenIndices = [],
  expandSignal = null,
  emitJsonLd = true,
  className = "",
}: FaqSectionProps) {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <section id={id} className={className}>
      {emitJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}
      {heading ? (
        <h2 className="mb-4 text-[14px] font-medium text-muted">{heading}</h2>
      ) : null}
      <FaqAccordion
        items={items}
        defaultOpenIndices={defaultOpenIndices}
        expandSignal={expandSignal}
      />
    </section>
  );
}
