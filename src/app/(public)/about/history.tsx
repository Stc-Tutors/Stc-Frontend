"use client";
import Image from "next/image";
import { imageAlt } from "@/lib/image-alt";
import { usePageSection } from "@/hooks/use-page-section";
import { AboutHistoryContent, PageSectionKey } from "@/types/content";
import { sanitizeRichText } from "@/lib/sanitize-html";

const DEFAULT_HISTORY: AboutHistoryContent = {
  heading: "History & Mission",
  body: "Founded in 2024, STC Tutors began as a mission-driven virtual education platform. We aim to equip students across many education systems around the world with the skills to succeed academically, professionally, and personally. What started as a lean academic tutoring initiative has expanded into a multi-disciplinary online academy.",
  imageUrl: "/image/about.jpg",
};

const History = () => {
  const content = usePageSection(PageSectionKey.ABOUT_HISTORY, DEFAULT_HISTORY);

  return (
    <section data-reveal className="bg-stc-royal px-6 py-20 text-white lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="text-4xl font-bold leading-[1.08] sm:text-5xl">{content.heading}</h2>
          <p className="mt-6 text-lg leading-relaxed text-white/85" dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.body) }} />
        </div>
        <div className="relative aspect-[3/2] overflow-hidden rounded-3xl lg:col-span-6 lg:col-start-7">
          <Image src={content.imageUrl} alt={imageAlt(content.imageUrl)} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
};

export default History;
