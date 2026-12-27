"use client";
import { ArrowRight, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { useRouter } from 'next/navigation';
import { GetFeaturedTutorsAction } from "@/reads/content";
import { usePageSection } from '@/hooks/use-page-section';
import { FeaturedTutor, PageSectionKey, TutorsSectionContent } from '@/types/content';

interface DisplayTutor {
  id: string;
  name: string;
  subject: string;
  image: string;
  experience: string;
  // null = no ratings yet: shown as "New tutor", never as made-up stars.
  rating: number | null;
}

const DEFAULT_TUTORS_SECTION: TutorsSectionContent = {
  eyebrow: "A Growing Network of Carefully Checked Tutors",
  heading: "Get expert tutoring from qualified educators",
  body: "We’re curating a strong pool of dedicated, qualified educators, each checked through our application and screening process before they teach.",
  buttonText: "Find Tutor",
  buttonLink: "/lms-home/student/dashboard",
};

function toDisplayTutor(t: FeaturedTutor): DisplayTutor {
  const user = typeof t.tutor === "object" ? t.tutor : null;
  const name = user ? `${user.firstName} ${user.lastName}` : "STC Tutor";
  const subject = t.teachingCombinations[0]?.subjectsTaught[0] ?? "Multiple subjects";
  return {
    id: t.id,
    name,
    subject,
    // No avatar: initials (below), never someone else's stock photo standing in for a real tutor.
    image: user?.avatarUrl || "",
    experience: t.yearsOfExperience ? `${t.yearsOfExperience}+ years experience` : "Experienced tutor",
    rating: t.rating.totalRatings > 0 ? Math.round(t.rating.averageRating * 10) / 10 : null,
  };
}

const TutorsSection = () => {
  const content = usePageSection(PageSectionKey.TUTORS_SECTION, DEFAULT_TUTORS_SECTION);
  // Only real tutors an admin has marked "show on homepage" - the carousel stays hidden until there is at least one.
  const [tutors, setTutors] = useState<DisplayTutor[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    GetFeaturedTutorsAction().then(([res]) => {
      if (res?.data && res.data.length > 0) setTutors(res.data.map(toDisplayTutor));
    });
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === tutors.length - 1 ? 0 : prevIndex + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? tutors.length - 1 : prevIndex - 1
    );
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  return (
    <section className="bg-stc-bg px-6 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end" data-reveal>
          <div className="lg:col-span-7">
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-stc-accent">{content.eyebrow}</p>
            <h2 className="text-4xl font-bold leading-[1.08] text-stc-ink sm:text-5xl">{content.heading}</h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-lg leading-relaxed text-stc-muted">{content.body}</p>
            <button
              type="button"
              className="group mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-stc-royal px-7 py-3 font-semibold text-white transition-colors duration-200 hover:bg-stc-royal-hover whitespace-nowrap"
              onClick={() => router.push(content.buttonLink)}
            >
              {content.buttonText}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
            </button>
          </div>
        </div>

        {tutors.length > 0 && (
          <div className="relative mt-16">
            <div className="-mx-2 overflow-hidden">
              <div
                ref={carouselRef}
                className="flex transition-transform duration-500 ease-out [--card:100%] motion-reduce:transition-none md:[--card:50%] lg:[--card:33.3333%]"
                // Move by one card (not one full track width) - cards are 1/1, 1/2 or 1/3 of the track per breakpoint.
                style={{ transform: `translateX(calc(-${currentIndex} * var(--card)))` }}
              >
                {tutors.map((tutor) => (
                  <div key={tutor.id} className="w-full shrink-0 px-2 md:w-1/2 lg:w-1/3">
                    <article className="group overflow-hidden rounded-2xl border border-stc-border bg-stc-surface">
                      <div className="relative aspect-[4/5] overflow-hidden">
                        {tutor.image ? (
                        <Image
                            src={tutor.image}
                            alt={tutor.name}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                          />
                        ) : (
                          <div aria-hidden className="flex h-full w-full items-center justify-center bg-stc-royal font-display text-6xl font-bold text-stc-cyan">
                            {tutor.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("")}
                          </div>
                        )}
                        <span className="absolute left-4 top-4 rounded-full bg-stc-cyan px-3 py-1 text-xs font-semibold text-stc-deep">{tutor.subject}</span>
                      </div>
                      <div className="p-6">
                        <h3 className="text-xl font-semibold text-stc-ink">{tutor.name}</h3>
                        {tutor.rating === null ? (
                          <p className="mt-2 text-sm font-semibold text-stc-muted">New tutor - no ratings yet</p>
                        ) : (
                          <div className="mt-2 flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} aria-hidden className={`size-4 ${i < Math.floor(tutor.rating!) ? "fill-amber-400 text-amber-400" : "text-stc-border"}`} />
                            ))}
                            <span className="ml-2 text-sm font-semibold text-stc-muted">
                              <span className="sr-only">Rated </span>
                              {tutor.rating}
                              <span className="sr-only"> out of 5 by learners</span>
                            </span>
                          </div>
                        )}
                        <p className="mt-2 text-sm text-stc-muted">{tutor.experience}</p>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between gap-6">
              <div className="flex gap-2">
                {tutors.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => goToSlide(index)}
                    className="flex size-11 items-center"
                    aria-label={`Go to slide ${index + 1}`}
                    aria-current={index === currentIndex}
                  >
                    <span className={`h-1.5 w-8 origin-left rounded-full transition-transform duration-300 motion-reduce:transition-none ${index === currentIndex ? "bg-stc-royal" : "scale-x-[0.375] bg-stc-border"}`} />
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={prevSlide} className="flex size-12 items-center justify-center rounded-full border border-stc-border text-stc-ink transition-colors hover:border-stc-royal hover:bg-stc-royal hover:text-white" aria-label="Previous tutor">
                  <ChevronLeft className="size-5" aria-hidden />
                </button>
                <button type="button" onClick={nextSlide} className="flex size-12 items-center justify-center rounded-full border border-stc-border text-stc-ink transition-colors hover:border-stc-royal hover:bg-stc-royal hover:text-white" aria-label="Next tutor">
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default TutorsSection;
