"use client";
import Image from 'next/image';
import { imageAlt } from "@/lib/image-alt";
import { usePageSection } from '@/hooks/use-page-section';
import { PageSectionKey, ServicesIntroContent } from '@/types/content';
import { sanitizeRichText } from '@/lib/sanitize-html';
import { SiteIcon } from '@/lib/site-icon';

const DEFAULT_SERVICES_INTRO: ServicesIntroContent = {
  eyebrow: "Our services",
  heading: "We are Your Complete Learning Solution to Education, Skills & Development",
  body: "We combine academic tutoring, professional development, tech training, and personal growth programs to help you achieve your goals.",
  imageUrl: "/image/images2.jpg",
  features: [
    { icon: "graduation", text: "Academic Tutoring" },
    { icon: "briefcase", text: "Professional Development" },
    { icon: "laptop", text: "Tech Training" },
    { icon: "brain", text: "Personal Growth Programs" },
  ],
};

const ServicesSection = () => {
  const content = usePageSection(PageSectionKey.SERVICES_INTRO, DEFAULT_SERVICES_INTRO);

  return (
    <section className="bg-stc-surface px-6 pb-20 pt-16 lg:pb-28 lg:pt-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          {content.eyebrow && <p className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-stc-accent">{content.eyebrow}</p>}
          <h1 className="text-4xl font-bold leading-[1.05] text-stc-ink sm:text-5xl lg:text-6xl">{content.heading}</h1>
          <div className="mt-6 max-w-xl text-lg leading-relaxed text-stc-muted" dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.body) }} />
          <ul className="mt-9 grid gap-3 sm:grid-cols-2" data-reveal-stagger>
            {content.features.map((service, index) => (
              <li key={index} className="flex items-center gap-3 font-medium text-stc-ink">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-stc-cyan-soft text-stc-accent">
                  <SiteIcon value={service.icon} size={18} />
                </span>
                {service.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl lg:col-span-5 lg:col-start-8">
          <Image src={content.imageUrl} alt={imageAlt(content.imageUrl)} fill priority className="object-cover" sizes="(max-width: 1024px) 100vw, 40vw" />
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
