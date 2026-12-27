"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import { Navigation, Pagination, Autoplay } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { GetHomepageSlidesAction, HomepageSlide } from "@/reads/site-content";

// Top-of-page promotional carousel, admin-managed (Stc-SuperAdmin's Site
// Content > Homepage Slides, platform-owner-only). Replaces the old
// WelcomeModal popup - same Swiper setup, but rendered inline as a normal
// page section instead of a dismissible overlay, and each slide's image
// links out to its configured URL instead of being static.
// The first slide is the top of the home page - fetch it first. The rest only load as the carousel brings them near the view.
const slideLoading = (i: number) =>
  i === 0 ? ({ loading: "eager", fetchPriority: "high" } as const) : ({ loading: "lazy", decoding: "async" } as const);

export default function HomeSlideshow() {
  const [slides, setSlides] = useState<HomepageSlide[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // Moving content must be pausable, and does not move at all for visitors who ask for reduced motion.
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const swiperRef = useRef<SwiperInstance | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const swiper = swiperRef.current;
    if (!swiper?.autoplay) return;
    if (playing && !reducedMotion) swiper.autoplay.start();
    else swiper.autoplay.stop();
  }, [playing, reducedMotion, slides.length]);

  useEffect(() => {
    GetHomepageSlidesAction().then(([res]) => {
      setSlides(res?.data ?? []);
      setIsLoading(false);
    });
  }, []);

  // No configured slides yet (or still loading) - collapse entirely rather
  // than showing an empty carousel shell.
  if (isLoading || slides.length === 0) return null;

  return (
    <section className="relative w-full" aria-roledescription="carousel" aria-label="Promotions">
      {slides.length > 1 && !reducedMotion && (
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="absolute bottom-3 right-3 z-20 inline-flex min-h-11 items-center gap-2 rounded-full bg-stc-deep/85 px-4 text-sm font-semibold text-white whitespace-nowrap"
        >
          {playing ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
          {playing ? "Pause slideshow" : "Play slideshow"}
        </button>
      )}
      <Swiper
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        modules={[Navigation, Pagination, Autoplay]}
        navigation
        pagination={{ clickable: true }}
        autoplay={reducedMotion ? false : { delay: 5000, pauseOnMouseEnter: true, disableOnInteraction: true }}
        speed={reducedMotion ? 0 : 300}
        loop={slides.length > 1}
        className="w-full h-[40svh] md:h-[55svh]"
      >
        {slides.map((slide, i) => (
          <SwiperSlide key={slide.id}>
            {slide.linkUrl ? (
              <a href={slide.linkUrl} target="_blank" rel="noopener noreferrer" className="block w-full h-full" aria-label={`${slide.caption || "Promotion"} (opens in a new tab)`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={slide.imageUrl} alt={slide.caption || "Promotion"} {...slideLoading(i)} className="w-full h-full object-cover" />
              </a>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={slide.imageUrl} alt={slide.caption || "Promotion"} {...slideLoading(i)} className="w-full h-full object-cover" />
            )}
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
