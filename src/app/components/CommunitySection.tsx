"use client";
import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { imageAlt } from "@/lib/image-alt";
import { usePageSectionStatus } from '@/hooks/use-page-section';
import { CommunityContent, PageSectionKey } from '@/types/content';
import { sanitizeRichText } from '@/lib/sanitize-html';

const DEFAULT_COMMUNITY: CommunityContent = {
  eyebrow: "Be part of a dynamic learning community",
  title: "Join our community of",
  highlightText: "learners globally",
  description:
    "Be part of a dynamic network of students, expert tutors, and industry professionals working together to inspire growth, foster collaboration, and unlock future-ready skills.",
  buttonText: "Start Learning",
  buttonLink: "/enroll",
  images: ["/image/tutor3.jpg", "/image/community5.jpg", "/image/community3.jpg", "/image/tutor4.jpg"],
};

const CommunitySection = () => {
  const { content, ready } = usePageSectionStatus(PageSectionKey.COMMUNITY, DEFAULT_COMMUNITY);
  const images = content.images.length > 0 ? content.images : DEFAULT_COMMUNITY.images;
  const [colOne, colTwo] = [images.slice(0, 2), images.slice(2, 4)];
  // Only links to other sites open in a new tab. A saved link without a leading slash ("auth/register") is a page here.
  const isExternal = /^https?:\/\//i.test(content.buttonLink);
  const buttonHref = isExternal || content.buttonLink.startsWith("/") ? content.buttonLink : `/${content.buttonLink}`;

  return (
    <section className="bg-stc-surface px-6 py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5" data-reveal>
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-stc-accent">{content.eyebrow}</p>
          <h2 className="text-4xl font-bold leading-[1.08] text-stc-ink sm:text-5xl">
            {content.title}{" "}
            {content.highlightText && (
              <span className="relative inline-block text-stc-accent">
                {content.highlightText}
                <span aria-hidden className="absolute -bottom-1 left-0 h-1.5 w-full rounded-full bg-stc-cyan" />
              </span>
            )}
          </h2>
          <div className="mt-6 max-w-lg text-lg leading-relaxed text-stc-muted" dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.description) }} />
          <a
            href={buttonHref}
            {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="group mt-9 inline-flex min-h-12 items-center gap-2 rounded-full bg-stc-royal px-7 py-3 font-semibold text-white transition-colors duration-200 hover:bg-stc-royal-hover whitespace-nowrap"
          >
            {content.buttonText}
            <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            {isExternal && <span className="sr-only">(opens in a new tab)</span>}
          </a>
        </div>

        {/* Offset two-column collage */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-6 lg:col-start-7" data-reveal-stagger>
          {[colOne, colTwo].map((col, c) => (
            <div key={c} className={`flex flex-col gap-4 ${c === 1 ? "pt-12" : ""}`}>
              {col.map((src, i) => (
                <div key={src} className={`group relative overflow-hidden rounded-2xl bg-stc-cyan-soft ${i === 0 ? "aspect-[4/5]" : "aspect-square"}`}>
                  {ready && <Image
                    src={src}
                    alt={imageAlt(src)}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                  />}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CommunitySection;
