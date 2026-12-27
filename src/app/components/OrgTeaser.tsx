"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, BadgeCheck, LayoutTemplate, Users } from "lucide-react";
import { ORG_SIGNUP_LINK } from "@/lib/org-signup-link";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STEPS = [
  { icon: LayoutTemplate, title: "Your own page", body: "Families find you at your own address: stctutors.com/o/your-name." },
  { icon: Users, title: "Your tutors, your families", body: "Bring your own tutors. STC vets them and runs scheduling, classes and payments." },
  { icon: BadgeCheck, title: "Keep what you earn", body: "Keep the larger share of what your families pay, with nothing upfront - or a fixed monthly plan where STC takes no share of your own families' payments." },
];

// Home page invitation to organisations and independent tutors to run their tutoring service on STC.
const OrgTeaser = () => {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-org-reveal]", { opacity: 0, y: 24, duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: root.current, start: "top 80%", once: true } });
        gsap.from("[data-org-step]", {
          opacity: 0,
          x: 24,
          duration: 0.5,
          ease: "power2.out",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} aria-labelledby="org-teaser-heading" className="bg-stc-surface px-6 py-20">
      <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-12 md:items-center">
        <div className="md:col-span-6" data-org-reveal>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-stc-accent">For organisations and independent tutors</p>
          <h2 id="org-teaser-heading" className="text-3xl font-bold leading-tight tracking-tight text-stc-ink sm:text-4xl md:text-5xl [text-wrap:balance]">
            Run your tutoring service on STC
          </h2>
          <p className="mt-5 max-w-lg text-lg text-stc-muted">
            Keep your name and your families. We provide the classroom, scheduling, payments and support.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href={ORG_SIGNUP_LINK.href}
              className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-stc-royal px-6 py-3 font-semibold text-white transition-colors duration-200 hover:bg-stc-royal-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stc-cyan whitespace-nowrap"
            >
              See how it works
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
            </Link>
            <Link href="/contact" className="inline-flex min-h-12 items-center rounded-full border border-stc-border px-6 py-3 font-semibold text-stc-ink transition-colors duration-200 hover:border-stc-royal whitespace-nowrap">
              Talk to us first
            </Link>
          </div>
        </div>

        <ol className="space-y-4 md:col-span-6 md:pl-8">
          {STEPS.map(({ icon: Icon, title, body }) => (
            <li key={title} data-org-step className="flex gap-4 rounded-xl border border-stc-border bg-stc-bg p-5 transition-[translate] hover:-translate-y-0.5 motion-reduce:transition-none duration-200 hover:shadow-md">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-stc-cyan-soft text-stc-accent">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold text-stc-ink">{title}</h3>
                <p className="mt-1 text-sm text-stc-muted">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default OrgTeaser;
