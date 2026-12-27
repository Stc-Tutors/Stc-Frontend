import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { GetPublicMarketplaceAction } from "@/reads/marketplace";
import { MARKETPLACE_LINK } from "@/lib/org-signup-link";

// Home page invitation to the public Marketplace (/marketplace). Shows a few real courses (no prices - those depend on the
// visitor's country and are worked out on the Marketplace page itself). Hidden entirely when nothing is on sale yet.
export default async function MarketplaceTeaser() {
  const [res] = await GetPublicMarketplaceAction();
  const data = res?.data;
  if (!data || data.courses.length === 0) return null;
  const picks = data.courses.slice(0, 3);

  return (
    <section aria-labelledby="marketplace-teaser-heading" className="bg-stc-bg px-6 py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-12 md:items-end">
        <div className="md:col-span-5" data-reveal>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-stc-accent-text">Marketplace</p>
          <h2 id="marketplace-teaser-heading" className="font-display text-3xl font-bold leading-tight tracking-tight text-stc-ink sm:text-4xl md:text-5xl [text-wrap:balance]">
            Find a course and start this week
          </h2>
          <p className="mt-5 max-w-md text-lg text-stc-muted">
            {data.courses.length} live course{data.courses.length === 1 ? "" : "s"} across {data.services.length} service{data.services.length === 1 ? "" : "s"}, each checked by STC, priced in your
            currency.
          </p>
          <Link
            href={MARKETPLACE_LINK.href}
            className="group mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-stc-royal px-7 py-3 font-semibold text-white transition-colors duration-200 hover:bg-stc-royal-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stc-cyan whitespace-nowrap"
          >
            Browse the Marketplace
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
          </Link>
        </div>

        <ul className="grid gap-3 md:col-span-7" data-reveal-stagger>
          {picks.map((c, i) => (
            <li key={c.id}>
              <Link
                href={MARKETPLACE_LINK.href}
                className={`group flex items-center gap-5 rounded-3xl border p-5 transition-colors duration-200 ${i === 0 ? "border-stc-royal bg-stc-royal text-white" : "border-stc-border bg-stc-surface text-stc-ink hover:border-stc-royal"}`}
              >
                <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${i === 0 ? "bg-white/15 text-stc-cyan" : "bg-stc-cyan-soft text-stc-royal"}`}>
                  <BookOpen className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-xs font-semibold uppercase tracking-wide ${i === 0 ? "text-stc-cyan" : "text-stc-accent-text"}`}>{c.serviceName}</span>
                  <span className="mt-0.5 block truncate font-display text-lg font-semibold">{c.title}</span>
                  <span className={`block text-sm ${i === 0 ? "text-white/75" : "text-stc-muted"}`}>
                    {[c.lessons ? `${c.lessons} lessons` : null, c.language, c.tutor?.name].filter(Boolean).join(" · ")}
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
