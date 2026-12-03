"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Scroll reveals for the organisation pages: every [data-reveal] block fades up as it enters, and children of a
// [data-reveal-stagger] group follow one after another. Smooth scrolling via Lenis, synced to GSAP's ticker.
// With prefers-reduced-motion nothing moves and everything renders in its final state.
// `still`: no motion at all - for the dashboard preview, which lives inside the app's own scrolling panel (Lenis and
// ScrollTrigger both watch the window, so there they would hijack scrolling and leave sections hidden).
export default function OrgMotion({ children, className, still }: { children: React.ReactNode; className?: string; still?: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (still) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const lenis = new Lenis();
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.from(el, { opacity: 0, y: 28, duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
        });
        gsap.utils.toArray<HTMLElement>("[data-reveal-stagger]").forEach((group) => {
          gsap.from(group.children, {
            opacity: 0,
            y: 16,
            scale: 0.97,
            duration: 0.45,
            ease: "back.out(1.4)",
            stagger: { each: 0.06, grid: "auto" },
            scrollTrigger: { trigger: group, start: "top 85%", once: true },
          });
        });

        return () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      });
    },
    { scope: root, dependencies: [still] }
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
