"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Globe2, ListChecks, Search, UserRound, Users } from "lucide-react";
import { CountrySelect, matchPlatformCountry } from "@/components/ui/country-select";
import { guessVisitorCountry, rememberResidence } from "@/lib/display-currency";
import { GetPublicMarketplaceAction } from "@/reads/marketplace";
import { useUser } from "@/contexts/user-context";
import { UserRole } from "@/types/user";
import type { PublicMarketplace, PublicMarketplaceCourse } from "@/types/marketplace";

const money = (amount: number, currency: string) => {
  if (!amount) return "Free";
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: amount % 1 ? 2 : 0 }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
};

// Where "Enrol" takes someone. A signed-in family buying a course under a service: their own Marketplace with it picked. Everyone
// else: the course's own page, one form and then payment. Only a course with no page of its own (no price set on it) still offers
// the service sign-up, or signing in and coming back here (the page then forwards them).
function lmsMarketplace(role: UserRole | undefined, c: Pick<PublicMarketplaceCourse, "serviceType" | "id">): string | null {
  if (c.serviceType === "special") return null;
  const q = `?service=${encodeURIComponent(c.serviceType)}&course=${encodeURIComponent(c.id)}`;
  if (role === UserRole.PARENT) return `/lms-home/parent/marketplace${q}`;
  if (role === UserRole.STUDENT) return `/lms-home/student/marketplace${q}`;
  return null;
}

function CourseCard({ c, priced, featured, onEnrol }: { c: PublicMarketplaceCourse; priced: boolean; featured?: boolean; onEnrol: (c: PublicMarketplaceCourse) => void }) {
  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border border-stc-border bg-stc-surface transition-[translate] hover:-translate-y-0.5 motion-reduce:transition-none duration-300 hover:border-stc-royal hover:shadow-lg ${featured ? "md:col-span-2 md:flex-row" : ""}`}
    >
      <div className={`relative shrink-0 overflow-hidden bg-stc-royal ${featured ? "aspect-[16/10] md:aspect-auto md:w-1/2" : "aspect-[16/9]"}`}>
        {c.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- covers can come from any upload host, not only the configured image domains
          <img src={c.coverImageUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="flex h-full flex-col justify-end p-6 pt-14 text-white">
            <BookOpen className="mb-auto size-8 text-stc-cyan" aria-hidden="true" />
            <p className="font-display text-2xl font-semibold leading-tight [text-wrap:balance]">{c.category}</p>
          </div>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-stc-royal">{c.serviceName}</span>
      </div>

      <div className={`flex flex-1 flex-col gap-4 p-6 ${featured ? "md:p-9" : ""}`}>
        <div>
          <h3 className={`font-display font-semibold leading-snug text-stc-ink [text-wrap:balance] ${featured ? "text-2xl md:text-3xl" : "text-xl"}`}>{c.title}</h3>
          {c.subtitle && <p className="mt-1 text-sm font-medium text-stc-accent-text">{c.subtitle}</p>}
          <p className={`mt-3 text-sm leading-relaxed text-stc-muted ${featured ? "line-clamp-5" : "line-clamp-3"}`}>{c.summary}</p>
        </div>

        {featured && c.outcomes.length > 0 && (
          <ul className="space-y-1.5 text-sm text-stc-ink">
            {c.outcomes.map((o) => (
              <li key={o} className="flex gap-2">
                <ListChecks className="mt-0.5 size-4 shrink-0 text-stc-royal" aria-hidden="true" /> {o}
              </li>
            ))}
          </ul>
        )}

        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stc-muted">
          {c.lessons > 0 && (
            <li className="flex items-center gap-1">
              <ListChecks className="size-3.5" aria-hidden="true" /> {c.lessons} lessons
            </li>
          )}
          {c.language && (
            <li className="flex items-center gap-1">
              <Globe2 className="size-3.5" aria-hidden="true" /> {c.language}
            </li>
          )}
          {c.capacity && (
            <li className="flex items-center gap-1">
              <Users className="size-3.5" aria-hidden="true" /> Up to {c.capacity} learners
            </li>
          )}
          {c.tutor && (
            <li className="flex items-center gap-1">
              <UserRound className="size-3.5" aria-hidden="true" /> {c.tutor.name}
            </li>
          )}
        </ul>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-stc-border pt-4">
          <div aria-live="polite">
            {priced ? (
              <>
                <p className="font-display text-2xl font-bold tabular-nums text-stc-ink">{money(c.price.amount, c.price.currency)}</p>
                <p className="text-xs text-stc-muted">for the full course</p>
              </>
            ) : (
              <span className="block h-8 w-24 animate-pulse rounded-md bg-stc-border motion-reduce:animate-none" aria-label="Loading price" />
            )}
          </div>
          <button
            type="button"
            onClick={() => onEnrol(c)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-stc-royal px-5 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-stc-royal-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stc-cyan whitespace-nowrap"
          >
            Enrol
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function MarketplaceCatalogue({ initial }: { initial: PublicMarketplace | null }) {
  const router = useRouter();
  const { user } = useUser();
  const [data, setData] = useState(initial);
  const [country, setCountry] = useState("");
  // Prices depend on where the visitor lives, so none is shown until their country is settled (no flash of the wrong currency).
  const [priced, setPriced] = useState(false);
  const [service, setService] = useState("ALL");
  const [query, setQuery] = useState("");
  const [chooser, setChooser] = useState<PublicMarketplaceCourse | null>(null);

  const load = async (c: string | undefined) => {
    setPriced(false);
    const [res] = await GetPublicMarketplaceAction(c);
    if (res?.data) setData(res.data);
    setPriced(true);
  };

  useEffect(() => {
    let live = true;
    void matchPlatformCountry(guessVisitorCountry()).then((c) => {
      if (!live) return;
      if (c) setCountry(c);
      void load(c);
    });
    return () => {
      live = false;
    };
  }, []);

  // Back from signing in (/auth/login?next=/marketplace?enrol=<id>): carry on to their own Marketplace.
  useEffect(() => {
    if (!user || !data) return;
    const id = new URLSearchParams(window.location.search).get("enrol");
    const course = id ? data.courses.find((c) => c.id === id) : undefined;
    const to = course ? lmsMarketplace(user.role, course) : null;
    if (to) router.replace(to);
  }, [user, data, router]);

  useEffect(() => {
    if (!chooser) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setChooser(null);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [chooser]);

  const enrol = (c: PublicMarketplaceCourse) => {
    const to = user ? lmsMarketplace(user.role, c) : null;
    if (to) return router.push(to);
    // The course page is told which country the price on this card was for.
    const shownFor = country || data?.country;
    if (c.registerPath) return router.push(shownFor ? `${c.registerPath}?country=${encodeURIComponent(shownFor)}` : c.registerPath);
    setChooser(c);
  };

  const courses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.courses ?? []).filter(
      (c) => (service === "ALL" || c.serviceType === service) && (!q || [c.title, c.subtitle, c.category, c.summary, c.serviceName].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [data, service, query]);

  if (!data) return <p className="stc-container py-16 text-stc-muted">The Marketplace is not available right now - please try again shortly.</p>;

  const [featured, ...rest] = courses;
  const signedInOther = user && !lmsMarketplace(user.role, { serviceType: "", id: "" });

  return (
    <section aria-labelledby="catalogue-heading" className="stc-container pb-24">
      <h2 id="catalogue-heading" className="sr-only">
        Courses
      </h2>

      <div className="sticky top-[69px] z-10 -mx-6 mb-10 border-b border-stc-border bg-stc-bg/95 px-6 py-4 backdrop-blur md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <div role="tablist" aria-label="Filter by service" className="flex flex-1 flex-wrap gap-2">
            {[{ slug: "ALL", name: "All courses", count: data.courses.length }, ...data.services].map((s) => (
              <button
                key={s.slug}
                role="tab"
                aria-selected={service === s.slug}
                type="button"
                onClick={() => setService(s.slug)}
                className={`whitespace-nowrap min-h-10 rounded-full border px-4 text-sm font-medium transition-colors duration-200 ${service === s.slug ? "border-stc-royal bg-stc-royal text-white" : "border-stc-border bg-stc-surface text-stc-ink hover:border-stc-royal"}`}
              >
                {s.name} <span className={service === s.slug ? "text-white/70" : "text-stc-muted"}>{s.count}</span>
              </button>
            ))}
          </div>
          <label className="relative w-full sm:w-64">
            <span className="sr-only">Search courses</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stc-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses"
              className="min-h-10 w-full rounded-full border border-stc-border bg-stc-surface pl-9 pr-4 text-sm text-stc-ink placeholder:text-stc-muted focus:border-stc-royal focus:outline-none focus-visible:ring-2 focus-visible:ring-stc-royal/30"
            />
          </label>
          <div className="w-full sm:w-56">
            <CountrySelect
              value={country}
              placeholder="Prices for your country"
              onChange={(c) => {
                setCountry(c);
                rememberResidence(c);
                void load(c);
              }}
            />
          </div>
        </div>
      </div>

      {signedInOther && <p className="mb-6 rounded-2xl bg-stc-cyan-soft p-4 text-sm text-stc-ink">You&apos;re signed in with a staff account. To buy a course, sign in as a parent or a student.</p>}

      {courses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stc-border p-12 text-center text-stc-muted">
          {data.courses.length === 0 ? "New courses are on the way - check back soon." : "No course matches that search. Try another word or service."}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-reveal-stagger>
          {featured && <CourseCard c={featured} priced={priced} featured onEnrol={enrol} />}
          {rest.map((c) => (
            <CourseCard key={c.id} c={c} priced={priced} onEnrol={enrol} />
          ))}
        </div>
      )}

      {chooser && (
        <div role="dialog" aria-modal="true" aria-labelledby="enrol-heading" className="fixed inset-0 z-[1100] flex items-end justify-center p-4 sm:items-center">
          <button type="button" aria-label="Close" tabIndex={-1} className="absolute inset-0 cursor-default bg-stc-ink/50" onClick={() => setChooser(null)} />
          <div className="relative w-full max-w-md rounded-3xl bg-stc-surface p-6 shadow-2xl">
            <h3 id="enrol-heading" className="font-display text-xl font-semibold text-stc-ink">
              Enrol in {chooser.title}
            </h3>
            <p className="mt-2 text-sm text-stc-muted">New to STC? Create your account and enrol in one go. Already have an account? Sign in and we&apos;ll bring you back to this course.</p>
            <div className="mt-6 grid gap-3">
              <Link
                href={`/enroll?service=${encodeURIComponent(chooser.serviceType)}`}
                autoFocus
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-stc-royal px-6 font-semibold text-white transition-colors hover:bg-stc-royal-hover whitespace-nowrap"
              >
                Create an account and enrol <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/auth/login?next=${encodeURIComponent(`/marketplace?enrol=${chooser.id}`)}`}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-stc-border px-6 font-semibold text-stc-ink transition-colors hover:border-stc-royal whitespace-nowrap"
              >
                I have an account - sign in
              </Link>
              <button type="button" onClick={() => setChooser(null)} className="min-h-10 text-sm text-stc-muted hover:text-stc-ink whitespace-nowrap">
                Not now
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
