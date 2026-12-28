"use client";
import { usePageSectionStatus } from "@/hooks/use-page-section";
import { HeroContent, PageSectionKey } from "@/types/content";
import { sanitizeRichText } from "@/lib/sanitize-html";
import { Hero07 } from "@/components/ui/hero-07";
import SplitText from "@/components/SplitText";
import { SiteIcon } from "@/lib/site-icon";
import { STC_MOTTO } from "@/lib/motto";

const DEFAULT_HERO: HeroContent = {
  headline: "Empowering",
  highlightText: "Learners,",
  headlineSuffix: "Anywhere, Anytime",
  body: "Unlock academic success, professional growth, and digital skills through expert-led tutoring, tech training, personal development, and career support, all delivered virtually at your convenience.",
  imageUrl: "/image/home/online-class-international.jpg",
  primaryButtonText: "Get Started",
  primaryButtonLink: "/enroll",
  secondaryButtonText: "Login",
  secondaryButtonLink: "/auth/login",
  tagline: STC_MOTTO,
  offers: [
    { icon: "outline-graduation", text: "Academic tutoring" },
    { icon: "outline-book", text: "Exam preparation" },
    { icon: "outline-laptop", text: "Tech training" },
    { icon: "outline-briefcase", text: "Career support" },
  ],
};

// Words rise out of a mask on load (React Bits SplitText, GSAP SplitText underneath); each part of the
// CMS headline starts a beat after the one before.
const rise = (delay: number) => ({
  splitType: "words" as const,
  mask: true,
  trigger: "load" as const,
  tag: "span" as const,
  textAlign: "left" as const,
  delay: 70,
  duration: 0.9,
  ease: "power4.out",
  from: { yPercent: 110 },
  to: { yPercent: 0, delay },
});

const Hero = () => {
  const { content, ready } = usePageSectionStatus(PageSectionKey.HERO, DEFAULT_HERO);

  return (
    <Hero07
      tagline={content.tagline ?? ""}
      landscapeImage={ready ? content.imageUrl : ""}
      landscapeAlt="Learners in a tutoring session"
      title={
        <h1 className="flex flex-wrap gap-x-[0.25em]">
          <SplitText text={content.headline} {...rise(0)} />
          {content.highlightText && <SplitText text={content.highlightText} className="text-stc-accent" {...rise(0.15)} />}
          {content.headlineSuffix && <SplitText text={content.headlineSuffix} {...rise(0.3)} />}
        </h1>
      }
      description={<p dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.body) }} />}
      primaryCTA={content.primaryButtonText ? { text: content.primaryButtonText, link: content.primaryButtonLink } : undefined}
      secondaryCTA={content.secondaryButtonText ? { text: content.secondaryButtonText, link: content.secondaryButtonLink } : undefined}
      aside={
        <ul className="grid grid-cols-2 gap-2 sm:max-w-sm lg:grid-cols-1">
          {(content.offers ?? []).map(({ icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm font-medium text-stc-ink">
              <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-stc-cyan-soft text-stc-accent">
                <SiteIcon value={icon} size={16} />
              </span>
              {text}
            </li>
          ))}
        </ul>
      }
    />
  );
};

export default Hero;
