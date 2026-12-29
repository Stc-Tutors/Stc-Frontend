"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { usePageSection } from "@/hooks/use-page-section";
import { MarketplaceTeaserContent, PageSectionKey } from "@/types/content";
import { MARKETPLACE_LINK } from "@/lib/org-signup-link";

export interface TeaserCourse {
  id: string;
  title: string;
  serviceName: string;
  details: string;
}

// Mirrors Stc-SuperAdmin's DEFAULT_MARKETPLACE_TEASER (page-sections-tab.tsx) - keep in sync.
const DEFAULT_MARKETPLACE_TEASER: MarketplaceTeaserContent = {
  eyebrow: "Marketplace",
  heading: "Find a course and start this week",
  body: "{courses} across {services}, each checked by STC, priced in your currency.",
  buttonText: "Browse the Marketplace",
};

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// The words come from Site Content; the courses are handed over by MarketplaceTeaser.tsx.
export default function MarketplaceTeaserView({ picks, courseCount, serviceCount }: { picks: TeaserCourse[]; courseCount: number; serviceCount: number }) {
  const content = usePageSection(PageSectionKey.MARKETPLACE_TEASER, DEFAULT_MARKETPLACE_TEASER);
  if (content.hidden) return null;
  const body = content.body.replaceAll("{courses}", count(courseCount, "live course")).replaceAll("{services}", count(serviceCount, "service"));

  return (
    <section aria-labelledby="marketplace-teaser-heading" className="bg-stc-bg px-6 py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-12 md:items-end">
        <div className="md:col-span-5" data-reveal>
          {content.eyebrow && <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-stc-accent-text">{content.eyebrow}</p>}
          <h2 id="marketplace-teaser-heading" className="font-display text-3xl font-bold leading-tight tracking-tight text-stc-ink sm:text-4xl md:text-5xl [text-wrap:balance]">
            {content.heading}
          </h2>
          <p className="mt-5 max-w-md text-lg text-stc-muted">
            {body}
          </p>
          <Link
            href={MARKETPLACE_LINK.href}
            className="group mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-stc-royal px-7 py-3 font-semibold text-white transition-colors duration-200 hover:bg-stc-royal-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stc-cyan whitespace-nowrap"
          >
            {content.buttonText || DEFAULT_MARKETPLACE_TEASER.buttonText}
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
          </Link>
        </div>

        <ul className="grid gap-3 md:col-span-7" data-reveal-stagger>
          {picks.map((c, i) => (
            <li key={c.id}>
              <Link
                href={MARKETPLACE_LINK.href}
                className={`group flex items-center gap-5 rounded-3xl border p-5 transition-colors duration-200 ${i === 0 ? "border-stc-royal bg-stc-royal text-white hover:border-stc-royal-hover hover:bg-stc-royal-hover" : "border-stc-border bg-stc-surface text-stc-ink hover:border-stc-royal"}`}
              >
                <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${i === 0 ? "bg-white/15 text-stc-cyan" : "bg-stc-cyan-soft text-stc-royal"}`}>
                  <BookOpen className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-xs font-semibold uppercase tracking-wide ${i === 0 ? "text-stc-cyan" : "text-stc-accent-text"}`}>{c.serviceName}</span>
                  <span className="mt-0.5 block truncate font-display text-lg font-semibold">{c.title}</span>
                  <span className={`block text-sm ${i === 0 ? "text-white/75" : "text-stc-muted"}`}>
                    {c.details}
                  </span>
                </span>
                <ArrowUpRight className="size-5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
