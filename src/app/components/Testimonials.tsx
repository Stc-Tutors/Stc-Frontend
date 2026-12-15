"use client";
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { GetTestimonialsAction } from '@/server/content';
import { usePageSection } from '@/hooks/use-page-section';
import { PageSectionKey, Testimonial, TestimonialsIntroContent } from '@/types/content';

const DEFAULT_TESTIMONIALS_INTRO: TestimonialsIntroContent = {
  title: "Testimonials",
  subtitle: "What our customers say",
};

// Shown until real testimonials load (or if none are configured yet) - the
// site's original hardcoded copy, now just the fallback rather than the
// only option.
const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: "default-1",
    quote: "“After six months of tutoring, my grades jumped from D to B+ in Mathematics. The tutors here really know how to explain complex topics simply”",
    author: "Aminat Ayobo",
    program: "IJMB | 365"
  },
  {
    id: "default-2",
    quote: "“The Project Management course changed my career path completely. Within three months, I secured a better position. Worth every penny.”",
    author: "John Adams",
    program: "JUPEB | 329"
  },
  {
    id: "default-3",
    quote: "“The career counseling gave me clear direction and a solid plan for my future. Now I'm confidently pursuing my goals”",
    author: "Oji Clara",
    program: "IJMB | 365"
  }
];

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

const Testimonials = () => {
  const intro = usePageSection(PageSectionKey.TESTIMONIALS_INTRO, DEFAULT_TESTIMONIALS_INTRO);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(DEFAULT_TESTIMONIALS);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    GetTestimonialsAction().then(([res]) => {
      if (res?.data && res.data.length > 0) setTestimonials(res.data);
    });
  }, []);

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const current = testimonials[currentIndex] ?? testimonials[0];

  return (
    <section className="bg-stc-deep px-6 py-24 text-white lg:py-32" aria-roledescription="carousel" aria-label={intro.title}>
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-10 lg:col-span-4" data-reveal>
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-stc-cyan">{intro.title}</p>
            <h2 className="text-4xl font-bold leading-[1.08] sm:text-5xl">{intro.subtitle}</h2>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={prevTestimonial} className="flex size-12 items-center justify-center rounded-full border border-white/25 transition-colors hover:border-stc-cyan hover:bg-stc-cyan hover:text-stc-deep" aria-label="Previous testimonial">
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button type="button" onClick={nextTestimonial} className="flex size-12 items-center justify-center rounded-full border border-white/25 transition-colors hover:border-stc-cyan hover:bg-stc-cyan hover:text-stc-deep" aria-label="Next testimonial">
              <ChevronRight className="size-5" aria-hidden />
            </button>
            <span className="ml-3 font-display text-sm tabular-nums text-white/70" aria-live="polite">
              {String(currentIndex + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}
            </span>
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6" data-reveal>
          <Quote className="size-12 text-stc-cyan" aria-hidden />
          <AnimatePresence mode="wait">
            {current && (
              <motion.figure
                key={current.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6"
              >
                <blockquote className="font-display text-2xl font-medium leading-snug sm:text-3xl lg:text-4xl">
                  {current.quote}
                </blockquote>
                <figcaption className="mt-10 flex items-center gap-4">
                  {/* No photo saved: initials, never a stand-in stock face. */}
                  <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-stc-cyan font-display text-lg font-bold text-stc-deep ring-2 ring-stc-cyan">
                    {current.imageUrl ? (
                      <Image src={current.imageUrl} alt="" fill sizes="56px" className="object-cover" />
                    ) : (
                      <span aria-hidden>{initials(current.author)}</span>
                    )}
                  </span>
                  <span>
                    <span className="block font-semibold">{current.author}</span>
                    <span className="block text-sm text-white/70">{current.program}</span>
                  </span>
                </figcaption>
              </motion.figure>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;