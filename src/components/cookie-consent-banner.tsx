"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Cookie } from "lucide-react";
import { getCookieChoice, OPEN_COOKIE_SETTINGS_EVENT, setCookieChoice, type CookieChoice } from "@/lib/cookie-consent";

// Asks before any marketing cookie is used. Mounted only where marketing cookies can be used (the /go campaign
// pages, next to MetaPixel). Accept and Reject are equal buttons; closing without choosing counts as no consent.
// It sits bottom-left on wide screens because the help widget is bottom-right, and does not block the page.
export default function CookieConsentBanner() {
  const [open, setOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    queueMicrotask(() => setOpen(getCookieChoice() === null));
    const reopen = () => {
      setOpen(true);
      // Move focus to the notice when it was opened on purpose, so keyboard and screen-reader users land on it.
      requestAnimationFrame(() => headingRef.current?.focus());
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
  }, []);

  if (!open) return null;

  const choose = (choice: CookieChoice) => {
    setCookieChoice(choice);
    setOpen(false);
  };

  return (
    <section
      aria-labelledby="cookie-consent-heading"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-stc-border bg-stc-surface p-4 text-stc-ink shadow-[0_-8px_30px_rgba(15,16,53,0.12)] md:inset-x-auto md:bottom-4 md:left-4 md:max-w-md md:rounded-2xl md:border print:hidden"
    >
      <div className="flex items-start gap-3">
        <Cookie aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-stc-accent" />
        <div>
          <h2 id="cookie-consent-heading" ref={headingRef} tabIndex={-1} className="rounded text-base font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stc-royal">
            Can we use marketing cookies?
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-stc-muted">
            With your permission, this page uses Meta&apos;s cookies to measure how well our Facebook and Instagram adverts
            work. They stay off unless you accept. Cookies needed for the site to work are always on.{" "}
            <Link href="/cookies" className="font-medium text-stc-accent underline underline-offset-2 whitespace-nowrap">
              Read our Cookie Policy
            </Link>
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => choose("rejected")}
          className="min-h-11 rounded-xl border-2 border-stc-royal bg-stc-surface px-4 text-sm font-semibold text-stc-accent transition-colors hover:bg-stc-cyan-soft whitespace-nowrap"
        >
          Reject marketing cookies
        </button>
        <button
          type="button"
          onClick={() => choose("accepted")}
          className="min-h-11 rounded-xl border-2 border-stc-royal bg-stc-royal px-4 text-sm font-semibold text-white transition-colors hover:bg-stc-royal-hover whitespace-nowrap"
        >
          Accept marketing cookies
        </button>
      </div>
    </section>
  );
}
