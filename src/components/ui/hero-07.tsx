"use client";

// Adapted from 21st.dev "Editorial Image Hero" (hero-07, https://21st.dev/@felipemenezes098/components/hero-07):
// full-width landscape image above a 12-column split - tagline column on the left, headline/description/CTAs on the right.
// Changes for STC: framer-motion (already installed) instead of `motion`, CSS text-balance instead of react-wrap-balancer,
// next/link CTAs instead of its Cta helper, ReactNode title/description (the title is a React Bits SplitText, the
// description is CMS rich text), an `aside` slot under the tagline, and STC brand tokens/fonts in place of its serif look.

import * as React from "react";
import Link from "next/link";
import { motion, MotionConfig, type Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface HeroCta {
  text: string;
  link: string;
}

export interface Hero07Props {
  tagline: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  landscapeImage: string;
  landscapeAlt?: string;
  primaryCTA?: HeroCta;
  secondaryCTA?: HeroCta;
  aside?: React.ReactNode;
}

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const mediaItem: Variants = {
  hidden: { opacity: 0, scale: 1.04 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
};

export function Hero07({ tagline, title, description, landscapeImage, landscapeAlt = "", primaryCTA, secondaryCTA, aside }: Readonly<Hero07Props>) {
  return (
    // "user": visitors who ask for less motion get a plain fade. (Skipping the animation for them left the picture, text and
    // buttons stuck at the invisible first frame the server had already sent.)
    <MotionConfig reducedMotion="user">
    <section className="relative isolate w-full overflow-hidden bg-stc-bg" data-no-reveal>
      <motion.div
        className="relative w-full overflow-hidden"
        variants={mediaItem}
        initial="hidden"
        animate="visible"
      >
        <div className="relative h-[34svh] overflow-hidden bg-stc-cyan-soft mask-fade-b sm:h-[42svh] lg:h-[50svh]">
          {/* Empty src = saved Site Content still loading: keep the box, no picture yet (no default-then-swap flash). */}
          {landscapeImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={landscapeImage}
              src={landscapeImage}
              alt={landscapeAlt}
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover object-[center_35%] animate-in fade-in duration-500"
            />
          )}
          {/* Royal wash at the bottom edge ties the photo into the page colour. */}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-stc-royal/10 mix-blend-multiply" />
        </div>
      </motion.div>

      <motion.div
        className="relative z-10 stc-container grid grid-cols-1 gap-10 pb-20 pt-6 sm:pb-24 lg:grid-cols-12 lg:pb-28"
        variants={container}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={item} className="flex flex-col gap-6 lg:col-span-4 lg:col-start-1">
          {tagline && (
            <p className="max-w-xs text-sm font-medium uppercase leading-relaxed tracking-[0.16em] text-stc-accent sm:text-base text-balance">
              {tagline}
            </p>
          )}
          {aside}
        </motion.div>

        <div className="flex flex-col items-start gap-6 sm:gap-8 lg:col-span-7 lg:col-start-6">
          <div className="text-4xl font-bold leading-[1.05] text-stc-ink sm:text-5xl lg:text-6xl xl:text-7xl">{title}</div>
          {description && (
            <motion.div variants={item} className="max-w-xl text-base leading-relaxed text-stc-muted sm:text-lg">
              {description}
            </motion.div>
          )}
          {(primaryCTA || secondaryCTA) && (
            <motion.div variants={item} className="flex flex-wrap items-center gap-x-4 gap-y-3">
              {primaryCTA && (
                <Link
                  href={primaryCTA.link}
                  className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-stc-royal px-7 py-3 font-semibold text-white transition-colors duration-200 hover:bg-stc-royal-hover whitespace-nowrap"
                >
                  {primaryCTA.text}
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
                </Link>
              )}
              {secondaryCTA && (
                <Link
                  href={secondaryCTA.link}
                  className={cn(
                    "inline-flex min-h-12 items-center rounded-full border border-stc-border px-7 py-3 font-semibold text-stc-ink",
                    "transition-colors duration-200 hover:border-stc-royal hover:text-stc-accent",
                  )}
                >
                  {secondaryCTA.text}
                </Link>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>
    </section>
    </MotionConfig>
  );
}

export default Hero07;
