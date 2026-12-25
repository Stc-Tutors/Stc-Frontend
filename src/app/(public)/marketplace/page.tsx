import Link from "next/link";
import type { Metadata } from "next";
import { CalendarCheck2, CreditCard, MousePointerClick, ShieldCheck } from "lucide-react";
import Footer from "../../components/Footer";
import MarketplaceCatalogue from "./_components/MarketplaceCatalogue";
import { GetPublicMarketplaceAction } from "@/server/marketplace";

export const metadata: Metadata = {
  title: "Marketplace",
  description: "Browse STC Tutors courses taught live by vetted tutors. See what each course covers and what it costs in your currency, then enrol in minutes.",
};

// Course list refreshed every few minutes; prices are fetched again in the browser for the visitor's own country.
export const revalidate = 300;

const STEPS = [
  { icon: MousePointerClick, title: "Pick a course", body: "See what it covers, how many lessons it has and who teaches it." },
  { icon: CreditCard, title: "Pay in your currency", body: "By card, bank transfer, mobile money or another option offered where you live." },
  { icon: CalendarCheck2, title: "Start learning", body: "Choose class times that suit you and join live lessons from your dashboard." },
];

export default async function MarketplacePage() {
  const [res] = await GetPublicMarketplaceAction();
  const initial = res?.data ?? null;
  const courseCount = initial?.courses.length ?? 0;
  const serviceCount = initial?.services.length ?? 0;

  return (
    <>
      <main className="bg-stc-bg">
        <section aria-labelledby="marketplace-heading" className="mx-auto grid max-w-6xl gap-10 px-6 pb-14 pt-16 md:grid-cols-12 md:px-8 md:pt-24">
          <div className="md:col-span-8" data-reveal>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-stc-accent-text">Marketplace</p>
            <h1 id="marketplace-heading" className="font-display text-4xl font-bold leading-[1.04] tracking-tight text-stc-ink sm:text-5xl md:text-7xl [text-wrap:balance]">
              Live courses, taught by tutors we vet.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-stc-muted">
              Every course here is checked by STC before it goes on sale. See what you&apos;ll learn and what it costs where you live, then enrol in a few minutes.
            </p>
            <p className="mt-4 text-sm text-stc-muted">
              Looking for a school or tuition centre?{" "}
              <Link href="/tutoring-services" className="font-semibold text-stc-royal underline-offset-2 hover:underline">
                See tutoring services on STC
              </Link>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 self-end md:col-span-4" data-reveal-stagger>
            <dl className="rounded-3xl bg-stc-royal p-6 text-white">
              <dt className="text-sm text-white/75">Courses</dt>
              <dd className="font-display text-4xl font-bold tabular-nums">{courseCount}</dd>
            </dl>
            <dl className="rounded-3xl border border-stc-border bg-stc-surface p-6">
              <dt className="text-sm text-stc-muted">Services</dt>
              <dd className="font-display text-4xl font-bold tabular-nums text-stc-ink">{serviceCount}</dd>
            </dl>
            <div className="col-span-2 flex items-start gap-3 rounded-3xl bg-stc-cyan-soft p-5 text-sm text-stc-ink">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-stc-royal" aria-hidden="true" />
              Vetted tutors, live classes, progress reports after every lesson.
            </div>
          </div>
        </section>

        <MarketplaceCatalogue initial={initial} />

        <section aria-labelledby="how-heading" className="bg-stc-deep px-6 py-20 text-white md:px-8">
          <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-12">
            <h2 id="how-heading" className="font-display text-3xl font-bold leading-tight md:col-span-4 md:text-4xl" data-reveal>
              How buying a course works
            </h2>
            <ol className="grid gap-6 sm:grid-cols-3 md:col-span-8" data-reveal-stagger>
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-3xl border border-white/15 p-6">
                  <s.icon className="size-6 text-stc-cyan" aria-hidden="true" />
                  <p className="mt-4 text-sm font-semibold text-stc-cyan">Step {i + 1}</p>
                  <p className="mt-1 font-display text-lg font-semibold">{s.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/75">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
