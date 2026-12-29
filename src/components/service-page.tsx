"use client";

import { useEffect, useState } from "react";
import YouTubeClickToLoad from "@/components/youtube-click-to-load";
import Image from "next/image";
import { useRouter } from "next/navigation";
import RegisterCTA from "@/components/register-cta";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GetServicePageBySlugAction } from "@/reads/content";
import { GetServiceBySlugAction } from "@/reads/service-catalog";
import { ServiceCatalogStatus } from "@/types/service-catalog";
import { ServiceContent } from "@/types/content";
import { sanitizeRichText } from "@/lib/sanitize-html";
import { SiteIcon } from "@/lib/site-icon";
import { FaqBlock } from "@/components/faq-section";
import { useSiteContentSnapshot } from "@/contexts/site-content-context";

// Hero/closing CTA, swapped in when `content.ctaHref` is set - for
// sales-motion services (e.g. B2B) where RegisterCTA's individual-student
// enroll/register routing doesn't apply. Styled to match RegisterCTA so
// swapping between the two is visually seamless.
function LinkCTA({ href, label, className }: { href: string; label: string; className?: string }) {
  return (
    <Button asChild className={cn("h-auto min-h-12 rounded-full bg-stc-royal px-7 py-3 font-semibold text-white hover:bg-stc-royal-hover", className)}>
      <a href={href}>{label}</a>
    </Button>
  );
}

// Converts any watch/youtu.be/embed-style YouTube URL into an embeddable
// player URL. Returns null for anything it can't confidently parse, so the
// caller can hide the section rather than risk rendering a broken iframe.
function getYouTubeEmbedUrl(videoUrl: string): string | null {
  try {
    const url = new URL(videoUrl);
    let videoId: string | null = null;

    if (url.hostname.includes("youtu.be")) {
      videoId = url.pathname.slice(1);
    } else if (url.hostname.includes("youtube.com")) {
      if (url.pathname === "/watch") {
        videoId = url.searchParams.get("v");
      } else if (url.pathname.startsWith("/embed/")) {
        videoId = url.pathname.split("/embed/")[1];
      }
    }

    return videoId ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}` : null;
  } catch {
    return null;
  }
}

// Merges the fetched ServicePage record over `defaults` field by field,
// rather than replacing `defaults` wholesale. This matters because the CMS
// record for a slug can be partial - e.g. an admin who only pasted a video
// URL via the Service Videos tab causes an upsert that creates a bare
// document with just `videoUrl` set; every other field is an empty
// string/array from the Mongoose schema defaults, not a deliberate "clear
// this section" from an admin. A wholesale replace would blank out the
// page's real hardcoded copy the moment any one field got saved. Falling
// back to `defaults` per-field for anything empty/missing means a field only
// overrides once it actually has content - the tradeoff is that clearing a
// list-type section back to fully empty via the CMS re-reveals the
// hardcoded defaults rather than hiding the section, which is an acceptable
// edge case next to the alternative of admin edits nuking unrelated content.
export function mergeWithDefaults(defaults: ServiceContent, fetched: Partial<ServiceContent>): ServiceContent {
  return {
    heroImageUrl: fetched.heroImageUrl || defaults.heroImageUrl,
    heroHeading: fetched.heroHeading || defaults.heroHeading,
    heroSubtitle: fetched.heroSubtitle || defaults.heroSubtitle,
    overview: fetched.overview || defaults.overview,
    videoUrl: fetched.videoUrl || defaults.videoUrl,
    keyFeatures: fetched.keyFeatures?.length ? fetched.keyFeatures : defaults.keyFeatures,
    courses: fetched.courses?.length ? fetched.courses : defaults.courses,
    benefits: fetched.benefits?.length ? fetched.benefits : defaults.benefits,
    whoFor: fetched.whoFor?.length ? fetched.whoFor : defaults.whoFor,
    howItWorks: fetched.howItWorks?.length ? fetched.howItWorks : defaults.howItWorks,
    testimonials: fetched.testimonials?.length ? fetched.testimonials : defaults.testimonials,
    faqs: fetched.faqs?.length ? fetched.faqs : defaults.faqs,
    ctaLabel: fetched.ctaLabel || defaults.ctaLabel,
    secondaryCtaLabel: fetched.secondaryCtaLabel || defaults.secondaryCtaLabel,
    // Template-only fields the CMS record never carries (see ServiceContent)
    // - always come from defaults, since `fetched` can't override them yet.
    ctaHref: defaults.ctaHref,
    pricing: defaults.pricing,
    testimonialsHeading: defaults.testimonialsHeading,
    closingHeading: defaults.closingHeading,
    closingBody: defaults.closingBody,
  };
}

// Single reusable template every /services/:slug marketing page renders
// from. Content comes from the admin-managed ServicePage record for this
// slug (Stc-SuperAdmin's Site Content > Services tab), merged field-by-field
// over `defaults` (that page's hardcoded starting copy) so a partially
// customized record can't blank out sections the admin never touched.
// `serviceType` is the value RegisterCTA sends to the enrollment flow -
// usually the same as `slug`, so it's optional. `slug` is always the Service
// Catalog's own slug, which is what the content manager saves under - not
// necessarily the page address (/services/tech-training is "tech-bootcamp").
//
// Section order and optionality are fixed by design: Hero, Overview, Steps,
// and the two CTAs always render. Video, Key Features, Courses, Benefits,
// Who This Is For, and Testimonials each render only when their content is
// present, so thinner services never show an empty section.
export default function ServicePage({
  slug,
  serviceType,
  defaults,
  content: providedContent,
}: {
  slug: string;
  serviceType?: string;
  defaults: ServiceContent;
  // When set, this component renders it as-is and skips its own CMS fetch -
  // for pages whose caller already fetched from a different content store
  // (e.g. the dedicated White-Label offering) and merged it with `defaults`
  // itself (see mergeWithDefaults, exported for that purpose).
  content?: ServiceContent;
}) {
  const savedPage = useSiteContentSnapshot().servicePages?.find((p) => p.slug === slug);
  const [content, setContent] = useState<ServiceContent>(providedContent ?? (savedPage ? mergeWithDefaults(defaults, savedPage) : defaults));
  const router = useRouter();
  // undefined = not checked yet, null = check skipped (providedContent) or
  // the lookup failed - either way, don't gate rendering on it.
  const [status, setStatus] = useState<ServiceCatalogStatus | null | undefined>(providedContent ? null : undefined);

  useEffect(() => {
    if (providedContent) return;
    GetServicePageBySlugAction(slug).then(([res]) => {
      if (res?.data) setContent(mergeWithDefaults(defaults, res.data));
    });
    // Every hardcoded /services/<slug> page (unlike the [slug] catch-all,
    // which already checks this) used to render its full content
    // regardless of the matching Service Catalog entry's status - a
    // service an admin left at PLANNED, or hasn't created in the catalog
    // at all yet, was fully live and enrollable-looking to visitors. Gate
    // here instead, once, so every page that renders through ServicePage
    // gets this for free. A lookup failure (service not in the catalog at
    // all) is deliberately NOT treated as "not Active" - it just skips the
    // gate, since a page still under active development shouldn't 404/gate
    // just because nobody's created its catalog entry yet.
    GetServiceBySlugAction(slug).then(([res]) => {
      setStatus(res?.data?.status ?? null);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, providedContent]);

  const embedUrl = content.videoUrl ? getYouTubeEmbedUrl(content.videoUrl) : null;
  const ctaServiceType = serviceType || slug;

  if (status && status !== ServiceCatalogStatus.ACTIVE) {
    return (
      <main className="flex flex-col items-center justify-center py-24 px-6 text-center min-h-[50svh]">
        <h1 className="text-4xl font-bold text-stc-ink mb-3">{content.heroHeading}</h1>
        <p className="text-2xl font-semibold text-stc-accent mb-4">Coming Soon</p>
        <p className="text-stc-muted max-w-md mb-8">
          We&apos;re still putting the finishing touches on this program. Check back soon, or explore our other
          services in the meantime.
        </p>
        <div className="flex gap-4 flex-wrap">
          <button
            onClick={() => router.back()}
            className="bg-gray-200 text-stc-ink px-6 py-3 rounded-lg hover:bg-gray-300 transition whitespace-nowrap"
          >
            ← Back
          </button>
          <button
            onClick={() => router.push("/services")}
            className="bg-stc-royal text-white px-6 py-3 rounded-lg hover:bg-stc-royal-hover transition whitespace-nowrap"
          >
            Browse Services
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="stc-container py-12 lg:py-16">
      {/* Hero */}
      <section className="mb-16 grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-stc-accent">Service</p>
          <h1 className="text-4xl font-bold leading-[1.05] text-stc-ink sm:text-5xl lg:text-6xl">{content.heroHeading}</h1>
          {content.heroSubtitle && <p className="mt-5 text-xl leading-relaxed text-stc-muted">{content.heroSubtitle}</p>}
        <div className="mt-8">
          {content.ctaHref ? (
            <LinkCTA href={content.ctaHref} label={content.ctaLabel || "Get in Touch"} />
          ) : (
            <RegisterCTA serviceType={ctaServiceType} label={content.ctaLabel || "Register Now"} />
          )}
        </div>
        </div>
        <div className="relative aspect-[3/2] overflow-hidden rounded-3xl bg-stc-cyan-soft lg:col-span-6 lg:col-start-7">
          {content.heroImageUrl && (
            <Image src={content.heroImageUrl} alt="" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          )}
        </div>
      </section>

      {/* Overview */}
      {content.overview && (
        <section data-reveal className="mb-12 max-w-3xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">Overview</h2>
          {/* Overview used to be plain text with blank-line-separated
              paragraphs; it's now rich HTML from the admin's formatting
              editor. Sniffing for a tag keeps pre-existing plain-text
              overviews rendering with their old paragraph spacing instead of
              collapsing into one line, without needing a data migration. */}
          {/<[a-z][\s\S]*>/i.test(content.overview) ? (
            <div className="text-stc-muted space-y-2" dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.overview) }} />
          ) : (
            content.overview.split("\n\n").map((p, i) => (
              <p key={i} className="mb-2 text-stc-muted">
                {p}
              </p>
            ))
          )}
        </section>
      )}

      {/* Video */}
      {embedUrl && (
        <section data-reveal className="mb-12 max-w-3xl mx-auto">
          <div className="relative w-full aspect-video rounded-lg overflow-hidden">
            <YouTubeClickToLoad embedUrl={embedUrl} title={`${content.heroHeading || "Service"} video`} />
          </div>
        </section>
      )}

      {/* Key Features */}
      {content.keyFeatures.length > 0 && (
        <section data-reveal className="mb-12">
          <h2 className="text-2xl font-semibold mb-6 text-center">Key Features</h2>
          {/* flex+justify-center instead of a fixed-column grid so a row with
              fewer cards than the column count (e.g. 2 features) centers as a
              group instead of hugging the left with empty grid cells on the
              right. */}
          <div className="flex flex-wrap justify-center gap-6">
            {content.keyFeatures.map((f, i) => (
              <div key={i} className="w-40 sm:w-48 md:w-56 text-center p-4 border rounded-lg">
                {f.icon && (
                  <div className="mb-2 flex justify-center text-stc-accent">
                    <SiteIcon value={f.icon} size={40} />
                  </div>
                )}
                <h3 className="font-medium">{f.title}</h3>
                {f.description && <p className="text-sm text-stc-muted mt-1">{f.description}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Courses / bundles */}
      {content.courses && content.courses.length > 0 && (
        <section data-reveal className="mb-12">
          <h2 className="text-2xl font-semibold mb-6">Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {content.courses.map((course, i) => (
              <div key={i} className="border rounded-lg p-6 bg-white shadow-md">
                <h3 className="text-xl font-bold text-stc-ink">{course.name}</h3>
                {course.items && course.items.length > 0 && (
                  <ul className="list-disc list-inside mt-2 space-y-1 text-stc-muted">
                    {course.items.map((item, j) => (
                      <li key={j}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Benefits */}
      {content.benefits.length > 0 && (
        <section data-reveal className="mb-12">
          <h2 className="text-2xl font-semibold mb-8 text-center">Benefits</h2>
          {/* Same flex+justify-center reasoning as Key Features - a grid
              leaves 1-2 benefits stuck on the left instead of centered. */}
          <div className="flex flex-wrap justify-center gap-8 text-center">
            {content.benefits.map((b, i) => (
              <div key={i} className="w-full sm:w-72 md:w-80">
                <h3 className="text-xl font-semibold mb-2">{b.title}</h3>
                <p dangerouslySetInnerHTML={{ __html: sanitizeRichText(b.description) }} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Pricing / plans */}
      {content.pricing && content.pricing.length > 0 && (
        <section data-reveal className="mb-12">
          <h2 className="text-2xl font-semibold mb-6 text-center">Pricing</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {content.pricing.map((plan, i) => (
              <div key={i} className="border rounded-lg p-6 bg-white shadow-md text-center">
                <h3 className="text-xl font-bold text-stc-ink">{plan.name}</h3>
                <p className="text-2xl font-bold mt-2">{plan.price}</p>
                {plan.billingNote && <p className="text-sm text-stc-muted">{plan.billingNote}</p>}
                {plan.features && plan.features.length > 0 && (
                  <ul className="text-left list-disc list-inside mt-4 space-y-1 text-stc-muted">
                    {plan.features.map((f, j) => (
                      <li key={j}>{f}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Who This Is For */}
      {content.whoFor && content.whoFor.length > 0 && (
        <section data-reveal className="mb-12 max-w-3xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">Who This Is For</h2>
          <ul className="list-disc list-inside space-y-2 text-stc-muted">
            {content.whoFor.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {/* How It Works */}
      {content.howItWorks.length > 0 && (
        <section data-reveal className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">How It Works</h2>
          <ol className="list-decimal list-inside space-y-2">
            {content.howItWorks.map((s, i) => (
              <li key={i}>
                <strong>{s.step}:</strong> <span dangerouslySetInnerHTML={{ __html: sanitizeRichText(s.description) }} />
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Testimonials */}
      {content.testimonials.length > 0 && (
        <section data-reveal className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">{content.testimonialsHeading || "Testimonials"}</h2>
          <div className="space-y-6">
            {content.testimonials.map((t, i) => (
              <blockquote key={i} className="p-4 border-l-4 border-stc-cyan bg-stc-bg">
                <p className="hang-quote italic">{t.quote}&rdquo;</p>
                <footer className="mt-2 text-right font-semibold">— {t.author}</footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {/* FAQs - hidden until the service has at least one */}
      <FaqBlock heading="Frequently asked questions" items={content.faqs ?? []} className="mb-12" />

      {/* Closing CTA banner - visually distinct from the hero, different copy */}
      <section data-reveal className="mb-12">
        <div className="max-w-2xl mx-auto text-center bg-stc-royal text-white rounded-xl p-8 shadow-on-royal">
          <h2 className="text-2xl font-bold mb-3">{content.closingHeading || "Ready to Get Started?"}</h2>
          <p className="mb-6 text-gray-200">
            {content.closingBody || `Join STC Tutors today and take the next step with ${content.heroHeading || "this program"}.`}
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 flex-wrap">
            <button
              onClick={() => window.history.back()}
              className="bg-white/10 text-white px-6 py-3 rounded-lg hover:bg-white/20 transition whitespace-nowrap"
            >
              ← Back
            </button>
            {content.ctaHref ? (
              <LinkCTA
                href={content.ctaHref}
                label={content.secondaryCtaLabel || "Get in Touch"}
                className="bg-white text-stc-ink hover:bg-stc-cyan"
              />
            ) : (
              <RegisterCTA
                serviceType={ctaServiceType}
                label={content.secondaryCtaLabel || "Enroll Now"}
                className="bg-white text-stc-ink hover:bg-stc-cyan"
              />
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
