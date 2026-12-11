export interface FaqItem {
  question: string;
  answer: string;
}

interface FaqSectionProps {
  id?: string;
  heading?: string;
  items: FaqItem[];
  className?: string;
}

export function FaqSection({
  id = "faq",
  heading = "Frequently asked questions",
  items,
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {heading ? (
        <h2 className="text-[13px] font-medium text-muted">{heading}</h2>
      ) : null}
      <dl
        className={
          heading
            ? "mt-4 divide-y divide-line border-t border-line"
            : "divide-y divide-line"
        }
      >
        {items.map((item) => (
          <div key={item.question} className="py-5">
            <dt className="text-[15px] font-medium leading-[1.45] text-ink">
              {item.question}
            </dt>
            <dd className="mt-2 text-[14.5px] leading-[1.65] text-muted">
              {item.answer}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
