"use client";
import { usePageSection } from '@/hooks/use-page-section';
import { FeaturesContent, PageSectionKey } from '@/types/content';
import { SiteIcon } from '@/lib/site-icon';

const DEFAULT_FEATURES: FeaturesContent = {
  eyebrow: "How it works",
  title: "Want to know how?",
  subtitle: "Get started in three simple steps",
  steps: [
    {
      title: "Register",
      description: "Register with STC Tutors. Quick and personalized learning starts now",
      icon: "pencil"
    },
    {
      title: "Get Tutor",
      description: "Get a perfect tutor expertly matched to your learning needs",
      icon: "teacher"
    },
    {
      title: "Start Learning",
      description: "Enjoy engaging live lessons and follow your progress as you go",
      icon: "graduation"
    }
  ]
};

const Features = () => {
  const content = usePageSection(PageSectionKey.FEATURES, DEFAULT_FEATURES);

  return (
    <section className="relative overflow-hidden bg-stc-royal px-6 py-24 text-white lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4" data-reveal>
          {content.eyebrow && <p className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-stc-cyan">{content.eyebrow}</p>}
          <h2 className="text-4xl font-bold leading-[1.08] sm:text-5xl">{content.title}</h2>
          <p className="mt-5 max-w-sm text-lg leading-relaxed text-white/80">{content.subtitle}</p>
        </div>

        <ol className="lg:col-span-7 lg:col-start-6" data-reveal-stagger>
          {content.steps.map((step, index) => (
            <li
              key={step.title + index}
              className="group grid grid-cols-[auto_1fr] items-start gap-x-6 gap-y-2 border-t border-white/20 py-8 last:border-b sm:grid-cols-[6rem_1fr_auto]"
            >
              <span className="font-display text-5xl font-bold leading-none text-stc-cyan sm:text-6xl" aria-hidden>
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-2xl font-semibold">{step.title}</h3>
                <p className="mt-2 max-w-md leading-relaxed text-white/80">{step.description}</p>
              </div>
              <span className="col-start-2 flex size-12 items-center justify-center rounded-full bg-white/10 text-stc-cyan transition-colors duration-300 group-hover:bg-stc-cyan group-hover:text-stc-deep sm:col-start-auto">
                <SiteIcon value={step.icon} size={22} />
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default Features;
