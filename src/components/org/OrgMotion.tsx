"use client";

// Wrapper for the organisation pages (programme page, join page, /o/<name> storefronts).
//
// It used to run its own Lenis smooth scroll and its own GSAP reveals for [data-reveal] / [data-reveal-stagger]. Every page
// that uses it sits inside the public site layout, whose SmoothMotion (components/public/smooth-motion.tsx) already does
// exactly that site-wide - so each block got two competing gsap.from() tweens and the page had two Lenis instances. The
// second tween records the first one's "opacity 0" as its end state, which left blocks - the join form among them -
// invisible until a refresh. SmoothMotion now does all of it (and honours prefers-reduced-motion); this only lays out.
// `still` is kept for the dashboard preview, where SmoothMotion doesn't run anyway.
export default function OrgMotion({ children, className }: { children: React.ReactNode; className?: string; still?: boolean }) {
  return <div className={className}>{children}</div>;
}
