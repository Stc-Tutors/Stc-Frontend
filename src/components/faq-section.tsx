"use client";

import { Plus } from "lucide-react";
import { usePageSection } from "@/hooks/use-page-section";
import { sanitizeRichText } from "@/lib/sanitize-html";
import { FaqContent, FaqItem, PageSectionKey } from "@/types/content";

const DEFAULT_FAQ: FaqContent = { heading: "Frequently asked questions", intro: "", items: [] };

// The rich-text answers are HTML; search engines want the plain words.
const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

// "Frequently asked questions" accordion. Renders nothing at all until there is at least one question, so a page never shows an empty box.
export function FaqBlock({ heading, intro, items, className }: { heading: string; intro?: string; items: FaqItem[]; className?: string }) {
  const shown = items.filter((i) => i.question?.trim() && i.answer?.trim());
  if (shown.length === 0) return null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: shown.map((i) => ({ "@type": "Question", name: i.question, acceptedAnswer: { "@type": "Answer", text: plain(i.answer) } })),
  };

  return (
    <section className={className ?? "bg-stc-surface px-6 py-24 lg:py-28"}>
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4" data-reveal>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-stc-accent">FAQ</p>
          <h2 className="text-4xl font-bold leading-[1.08] text-stc-ink">{heading}</h2>
          {intro && <p className="mt-4 text-lg text-stc-muted">{intro}</p>}
        </div>
        <div className="divide-y divide-stc-border border-y border-stc-border lg:col-span-7 lg:col-start-6" data-reveal>
          {shown.map((item, i) => (
            <details key={i} className="group py-2">
              <summary className="transition-colors duration-200 hover:text-stc-accent flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-medium text-stc-ink [&::-webkit-details-marker]:hidden">
                {item.question}
                <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-stc-cyan-soft text-stc-accent transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none">
                  <Plus className="size-4" />
                </span>
              </summary>
              <div className="pb-5 pr-12 leading-relaxed text-stc-muted" dangerouslySetInnerHTML={{ __html: sanitizeRichText(item.answer) }} />
            </details>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </section>
  );
}

// The page-level FAQ blocks edited in Site Content > Page Sections (FAQ: Homepage / Services / Contact / Careers).
export default function PageFaq({ sectionKey, className }: { sectionKey: PageSectionKey; className?: string }) {
  const content = usePageSection(sectionKey, DEFAULT_FAQ);
  return <FaqBlock heading={content.heading} intro={content.intro} items={content.items ?? []} className={className} />;
}
