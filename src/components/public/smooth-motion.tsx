"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Marketing-site motion: Lenis smooth scroll synced to GSAP's ticker, plus scroll reveals for anything marked
// data-reveal (one element fades up) or data-reveal-stagger (its direct children fade up in turn).
// Mounted once in (public)/layout.tsx; reveals re-scan on every client navigation. Reduced motion = no Lenis, no reveals.
export default function SmoothMotion() {
  const pathname = usePathname();

  // Lenis lives for the whole public session.
  useEffect(() => {
    if (reducedMotion()) return;

    const lenis = new Lenis({
      // Let inner scrollers (dialogs, menus, long selects, chat widget) scroll natively.
      allowNestedScroll: true,
      prevent: (node: HTMLElement) => !!node.closest?.("[role='dialog'], [data-lenis-prevent]"),
    });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // A Radix dialog (data-scroll-locked) or the mobile menu (body overflow hidden) locks the page: stop Lenis too,
    // otherwise the wheel still scrolls the page behind the overlay.
    const body = document.body;
    const sync = () => {
      const locked = body.hasAttribute("data-scroll-locked") || body.style.overflow === "hidden";
      if (locked) lenis.stop();
      else lenis.start();
    };
    const lockObserver = new MutationObserver(sync);
    lockObserver.observe(body, { attributes: true, attributeFilter: ["style", "data-scroll-locked"] });

    // Sections fill in after fetches (CMS text, tutors, testimonials), so trigger positions go stale - recompute.
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;
    const resizeObserver = new ResizeObserver(() => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 150);
    });
    resizeObserver.observe(body);

    return () => {
      clearTimeout(refreshTimer);
      lockObserver.disconnect();
      resizeObserver.disconnect();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  // Scroll reveals, re-run per page.
  useEffect(() => {
    if (reducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 32,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal-stagger]").forEach((group) => {
        gsap.from(group.children, {
          opacity: 0,
          y: 28,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.09,
          scrollTrigger: { trigger: group, start: "top 85%", once: true },
        });
      });
    });
    // Wait a frame so the new page's DOM is in place.
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(id);
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
