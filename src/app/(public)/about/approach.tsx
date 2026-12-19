"use client";
import { usePageSection } from "@/hooks/use-page-section";
import { AboutApproachContent, PageSectionKey } from "@/types/content";
import { SiteIcon } from "@/lib/site-icon";

const DEFAULT_APPROACH: AboutApproachContent = {
  approachTitle: "Our Approach",
  approachItems: [
    "Learner-centric: Custom paths tailored to grade level, age, and personal goals.",
    "Carefully checked: every tutor goes through our application and checking process before teaching.",
    "Privacy-first: Student-tutor connections happen through secure, admin-managed tools.",
    "Global-ready: learners and tutors in many countries, designed for global standards.",
  ],
  whyChooseTitle: "Why Choose Us?",
  whyChooseItems: [
    "Fully virtual, learn anytime, anywhere.",
    "Cross-border curriculum coverage.",
    "Free monthly group counseling webinars.",
    "Secure platform ensuring student and tutor privacy.",
    "Transparent pricing, no hidden fees, no direct payments.",
  ],
};

const Approach = () => {
  const content = usePageSection(PageSectionKey.ABOUT_APPROACH, DEFAULT_APPROACH);

  return (
    <section data-reveal className="bg-stc-bg px-6 py-20 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-3xl border border-stc-border bg-stc-surface p-8 lg:p-10">
            <p className="text-lg font-semibold text-stc-accent flex items-center gap-2">
              {content.approachIcon && <SiteIcon value={content.approachIcon} size={22} />}
              Our Values and Approach
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-stc-ink">{content.approachTitle}</h2>
            <ul className="mt-5 list-disc space-y-2 pl-5 text-stc-muted marker:text-stc-cyan">
              {content.approachItems.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-stc-border bg-stc-surface p-8 lg:p-10">
            <h2 className="text-lg font-semibold text-stc-accent flex items-center gap-2">
              {content.whyChooseIcon && <SiteIcon value={content.whyChooseIcon} size={22} />}
              {content.whyChooseTitle}
            </h2>
            <ul className="mt-5 list-disc space-y-2 pl-5 text-stc-muted marker:text-stc-cyan">
              {content.whyChooseItems.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Approach;
