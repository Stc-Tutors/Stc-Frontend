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
        // Only this page's own blocks (a document-wide lookup also caught the previous page's during a client navigation).
        const scope = root.current;
        if (!scope) return;
        const lenis = new Lenis();
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        const inView = (el: Element) => el.getBoundingClientRect().top < window.innerHeight;
        // Anything already on screen fades in straight away. It is never left waiting on a scroll trigger: after a client
        // navigation the trigger positions can be measured against the previous page's scroll, and the block (the join
        // form, for one) then stayed invisible until a refresh.
        scope.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
          const from = { opacity: 0, y: 28 };
          if (inView(el)) gsap.fromTo(el, from, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" });
          else gsap.from(el, { ...from, duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: el, start: "clamp(top 85%)", once: true } });
        });
        scope.querySelectorAll<HTMLElement>("[data-reveal-stagger]").forEach((group) => {
          const vars = { opacity: 0, y: 16, scale: 0.97, duration: 0.45, ease: "back.out(1.4)", stagger: { each: 0.06, grid: "auto" as const } };
          if (inView(group)) gsap.from(group.children, vars);
          else gsap.from(group.children, { ...vars, scrollTrigger: { trigger: group, start: "clamp(top 85%)", once: true } });
        });
        // Re-measure once the layout has settled (web fonts swap in, the form loads its options).
        const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
        void document.fonts?.ready.then(() => ScrollTrigger.refresh());

        return () => {
          cancelAnimationFrame(raf);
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
