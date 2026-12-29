import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Mail, MapPin, MessageCircle, Phone, Quote, Sparkles } from "lucide-react";
import type { OrgCornerStyle, OrgLandingContent } from "@/types/organization";
import OrgMotion from "./OrgMotion";
import { headingFontClass, orgBody } from "./fonts";

const STC_ROYAL = "#1800ad"; // STC brand default when the organisation has not picked a colour
const STC_CYAN = "#25d0ff";

// Readable text colour on a brand fill (WCAG relative luminance).
function onColor(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  return lum > 0.4 ? "#0f172a" : "#ffffff";
}

const HEX = /^#[0-9a-fA-F]{6}$/;

// Button / card / image rounding for each corner style.
const CORNERS: Record<OrgCornerStyle, { button: string; card: string; image: string }> = {
  ROUNDED: { button: "rounded-full", card: "rounded-2xl", image: "rounded-[2rem]" },
  SOFT: { button: "rounded-lg", card: "rounded-xl", image: "rounded-2xl" },
  SQUARE: { button: "rounded-sm", card: "rounded-sm", image: "rounded-md" },
};

function CtaButton({ label, href, large, accent, corner }: { label: string; href?: string; large?: boolean; accent: string; corner: string }) {
  const cls = `inline-flex items-center gap-2 ${corner} font-semibold ${large ? "px-7 py-4 text-lg" : "px-6 py-3"}`;
  const style = { backgroundColor: accent, color: accent === STC_CYAN ? "#0e0066" : onColor(accent) };
  if (!href) {
    return (
      <span className={cls} style={style}>
        {label}
        <ArrowRight className="size-5" aria-hidden="true" />
      </span>
    );
  }
  return (
    <Link href={href} className={`group ${cls} transition duration-200 hover:shadow-lg hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`} style={style}>
      {label}
      <ArrowRight className="size-5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
    </Link>
  );
}

export interface OrgStorefrontProps {
  name: string;
  content: OrgLandingContent;
  // Where the sign-up button goes. Omitted in the dashboard preview, where the button is inert.
  signupHref?: string;
  preview?: boolean;
}

// The organisation's public page - also used, unchanged, as the live preview in its dashboard editor.
// Everything the organisation typed is rendered as text, never as HTML.
export default function OrgStorefront({ name, content: c, signupHref, preview }: OrgStorefrontProps) {
  const primary = c.primaryColor && HEX.test(c.primaryColor) ? c.primaryColor : STC_ROYAL;
  const onPrimary = onColor(primary);
  // Accent: buttons always; numbers, icons and the FAQ "+" only when the organisation picked one (STC cyan is too light on white).
  const hasAccent = !!c.accentColor && HEX.test(c.accentColor);
  const accent = hasAccent ? c.accentColor! : STC_CYAN;
  const highlight = hasAccent ? accent : primary;
  const corners = CORNERS[c.cornerStyle ?? "ROUNDED"] ?? CORNERS.ROUNDED;
  const cta = c.ctaLabel || "Get started";
  const heading = c.heroHeading || name;

  const hasContact = c.contactEmail || c.contactPhone || c.whatsapp || c.address;

  return (
    <OrgMotion still={preview} className={`${headingFontClass(c.headingFont)} ${orgBody.variable} bg-stc-bg text-stc-ink [font-family:var(--font-org-body)]`}>
      {/* Hero: asymmetric - big type on the left, image bleeding off the right edge */}
      <section className="relative overflow-hidden" style={{ backgroundColor: primary, color: onPrimary }}>
        <div className="stc-container grid items-center gap-10 py-16 md:grid-cols-12 md:py-24">
          <div className="md:col-span-7" data-reveal>
            {c.logoUrl ? (
              <div className="relative mb-8 h-12 w-40">
                <Image src={c.logoUrl} alt={`${name} logo`} fill sizes="160px" className="object-contain object-left" />
              </div>
            ) : (
              <p className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] opacity-80">{name}</p>
            )}
            <h1 className="text-4xl font-bold leading-[1.05] tracking-tight [font-family:var(--font-org-display)] sm:text-5xl md:text-6xl [text-wrap:balance]">
              {heading}
            </h1>
            {c.heroSubheading && <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-90">{c.heroSubheading}</p>}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <CtaButton large label={cta} href={preview ? undefined : signupHref} accent={accent} corner={corners.button} />
              <span className="inline-flex items-center gap-1.5 text-sm opacity-80">
                <BadgeCheck className="size-4" aria-hidden="true" /> Classes delivered on STC Tutors
              </span>
            </div>
          </div>
          {c.heroImageUrl && (
            <div className="md:col-span-5 md:-mr-24" data-reveal>
              <div className={`relative aspect-[4/5] w-full overflow-hidden ${corners.image} shadow-2xl ring-1 ring-black/10`}>
                <Image src={c.heroImageUrl} alt="" fill priority={!preview} sizes="(min-width: 768px) 480px, 100vw" className="object-cover" />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* About: offset heading column + body */}
      {(c.aboutHeading || c.aboutBody) && (
        <section className="stc-container grid gap-8 py-20 md:grid-cols-12">
          <h2 className="text-3xl font-semibold leading-tight [font-family:var(--font-org-display)] md:col-span-4 md:text-4xl" style={{ color: primary }} data-reveal>
            {c.aboutHeading || `About ${name}`}
          </h2>
          {c.aboutBody && (
            <p className="whitespace-pre-line text-lg leading-relaxed text-slate-700 md:col-span-7 md:col-start-6" data-reveal>
              {c.aboutBody}
            </p>
          )}
        </section>
      )}

      {/* Services: numbered editorial list */}
      {c.services && c.services.length > 0 && (
        <section className="border-y border-slate-200 bg-white">
          <div className="stc-container py-20">
            <h2 className="mb-12 text-3xl font-semibold [font-family:var(--font-org-display)] md:text-4xl" data-reveal>
              What we teach
            </h2>
            <ol className="divide-y divide-slate-200" data-reveal-stagger>
              {c.services.map((s, i) => (
                <li key={i} className="grid gap-2 py-6 md:grid-cols-12 md:gap-8">
                  <span className="text-sm font-semibold tabular-nums md:col-span-1" style={{ color: highlight }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-xl font-semibold [font-family:var(--font-org-display)] md:col-span-4">{s.title}</h3>
                  {s.description && <p className="leading-relaxed text-slate-600 md:col-span-7">{s.description}</p>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Features: bento-style grid, first tile wider */}
      {c.features && c.features.length > 0 && (
        <section className="stc-container py-20">
          <h2 className="mb-10 text-3xl font-semibold [font-family:var(--font-org-display)] md:text-4xl" data-reveal>
            Why families choose us
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-reveal-stagger>
            {c.features.map((f, i) => (
              <div
                key={i}
                className={`${corners.card} border border-slate-200 bg-white p-6 transition-[translate] hover:-translate-y-0.5 motion-reduce:transition-none duration-200 hover:shadow-lg ${i === 0 ? "lg:col-span-2 lg:row-span-2 lg:p-10" : ""}`}
              >
                <Sparkles className={`${i === 0 ? "size-8" : "size-6"} mb-4`} style={{ color: highlight }} aria-hidden="true" />
                <h3 className={`${i === 0 ? "text-2xl" : "text-lg"} font-semibold [font-family:var(--font-org-display)]`}>{f.title}</h3>
                {f.description && <p className="mt-2 leading-relaxed text-slate-600">{f.description}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      {c.testimonials && c.testimonials.length > 0 && (
        <section style={{ backgroundColor: primary, color: onPrimary }}>
          <div className="stc-container py-20">
            <div className="grid gap-6 md:grid-cols-2" data-reveal-stagger>
              {c.testimonials.map((t, i) => (
                <figure key={i} className={`${corners.card} bg-white/10 p-8 ring-1 ring-white/15 ${i % 2 === 1 ? "md:translate-y-10" : ""}`}>
                  <Quote className="-ml-0.5 mb-4 size-7 opacity-70" aria-hidden="true" />
                  <blockquote className="text-lg leading-relaxed">{t.quote}</blockquote>
                  <figcaption className="mt-6 text-sm">
                    <span className="font-semibold">{t.name}</span>
                    {t.role && <span className="opacity-75"> · {t.role}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {c.faqs && c.faqs.length > 0 && (
        <section className="stc-container grid gap-10 py-24 md:grid-cols-12">
          <h2 className="text-3xl font-semibold [font-family:var(--font-org-display)] md:col-span-4 md:text-4xl" data-reveal>
            Questions parents ask
          </h2>
          <div className="space-y-3 md:col-span-8" data-reveal-stagger>
            {c.faqs.map((f, i) => (
              <details key={i} className={`group ${corners.card} border border-slate-200 bg-white p-5 open:shadow-sm`}>
                <summary className="hover:underline underline-offset-4 flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.question}
                  <span className="text-xl leading-none transition-transform duration-200 group-open:rotate-45" style={{ color: highlight }} aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-600">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Closing CTA + contact */}
      <section className="border-t border-slate-200 bg-white">
        <div className="stc-container grid gap-10 py-20 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7" data-reveal>
            <h2 className="text-4xl font-bold leading-tight [font-family:var(--font-org-display)] md:text-5xl [text-wrap:balance]">
              Ready to start with {name}?
            </h2>
            <div className="mt-8">
              <CtaButton large label={cta} href={preview ? undefined : signupHref} accent={accent} corner={corners.button} />
            </div>
          </div>
          {hasContact && (
            <address className="space-y-3 not-italic text-slate-700 md:col-span-4 md:col-start-9" data-reveal>
              {c.contactEmail && (
                <a href={`mailto:${c.contactEmail}`} className="flex items-center gap-3 hover:underline">
                  <Mail className="size-5 shrink-0" style={{ color: highlight }} aria-hidden="true" /> {c.contactEmail}
                </a>
              )}
              {c.contactPhone && (
                <a href={`tel:${c.contactPhone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-3 hover:underline">
                  <Phone className="size-5 shrink-0" style={{ color: highlight }} aria-hidden="true" /> {c.contactPhone}
                </a>
              )}
              {c.whatsapp && (
                <a href={`https://wa.me/${c.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:underline">
                  <MessageCircle className="size-5 shrink-0" style={{ color: highlight }} aria-hidden="true" /> WhatsApp {c.whatsapp}
                </a>
              )}
              {c.address && (
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-5 shrink-0" style={{ color: highlight }} aria-hidden="true" /> {c.address}
                </p>
              )}
            </address>
          )}
        </div>
      </section>
    </OrgMotion>
  );
}
