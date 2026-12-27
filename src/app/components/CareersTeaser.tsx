"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { usePageSection } from "@/hooks/use-page-section";
import { CareersTeaserContent, PageSectionKey } from "@/types/content";

const DEFAULT_CAREERS_TEASER: CareersTeaserContent = {
  heading: "We're Hiring",
  body: "Join a global team building the future of online education - as a tutor or across our wider staff.",
  buttonText: "Become a Tutor",
  buttonLink: "/auth/apply-tutor",
  secondaryButtonText: "View Other Openings",
  secondaryButtonLink: "/careers",
  imageUrl: "/image/home/tutor-teaching-online.jpg",
};

const CareersTeaser = () => {
  const content = usePageSection(PageSectionKey.CAREERS_TEASER, DEFAULT_CAREERS_TEASER);

  return (
    <section className="bg-stc-bg px-6 py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-10 overflow-hidden rounded-3xl bg-stc-royal text-white lg:grid-cols-12" data-reveal>
        <div className="p-8 sm:p-12 lg:col-span-6 lg:p-16">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.16em] text-stc-cyan">Careers</p>
          <h2 className="text-4xl font-bold leading-[1.08] sm:text-5xl">{content.heading}</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/85">{content.body}</p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href={content.buttonLink}
              className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-stc-cyan px-7 py-3 font-semibold text-stc-deep transition-colors duration-200 hover:bg-white whitespace-nowrap"
            >
              {content.buttonText}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
            </Link>
            <Link
              href={content.secondaryButtonLink}
              className="inline-flex min-h-12 items-center rounded-full border border-white/40 px-7 py-3 font-semibold text-white transition-colors duration-200 hover:bg-white/10 whitespace-nowrap"
            >
              {content.secondaryButtonText}
            </Link>
          </div>
        </div>
        {content.imageUrl && (
          <div className="relative h-72 self-stretch lg:col-span-6 lg:h-auto lg:min-h-[26rem]">
            <Image src={content.imageUrl} alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
        )}
      </div>
    </section>
  );
};

export default CareersTeaser;
