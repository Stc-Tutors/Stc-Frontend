"use client";

import { useEffect, useState } from "react";
import { COOKIE_CONSENT_EVENT, getCookieChoice, setCookieChoice, type CookieChoice } from "@/lib/cookie-consent";

// The "Cookie settings" panel on the Cookie Policy page: shows the current choice and lets the visitor change it.
export default function CookieSettings() {
  const [choice, setChoice] = useState<CookieChoice | null>(null);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    const sync = () => setChoice(getCookieChoice());
    queueMicrotask(sync);
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
  }, []);

  const choose = (next: CookieChoice) => {
    setCookieChoice(next);
    setSaved(next === "accepted" ? "Saved: marketing cookies allowed on our campaign pages." : "Saved: marketing cookies are off and Meta's cookies have been removed from this site.");
  };

  const status =
    choice === "accepted"
      ? "Allowed on our campaign pages."
      : choice === "rejected"
        ? "Off."
        : "Off (you have not made a choice yet).";

  return (
    <section id="settings" aria-labelledby="cookie-settings-heading" className="mt-10 scroll-mt-24 rounded-2xl border border-stc-border bg-stc-surface p-5">
      <h2 id="cookie-settings-heading" className="text-xl font-semibold text-stc-ink">
        Cookie settings
      </h2>
      <p className="mt-2 text-base text-stc-muted">
        Essential cookies: always on. Marketing cookies (Meta Pixel): <strong className="font-semibold text-stc-ink">{status}</strong>
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => choose("rejected")}
          aria-pressed={choice === "rejected"}
          className="min-h-11 rounded-xl border-2 border-stc-royal bg-stc-surface px-4 text-sm font-semibold text-stc-accent transition-colors hover:bg-stc-cyan-soft whitespace-nowrap"
        >
          Turn off marketing cookies
        </button>
        <button
          type="button"
          onClick={() => choose("accepted")}
          aria-pressed={choice === "accepted"}
          className="min-h-11 rounded-xl border-2 border-stc-royal bg-stc-royal px-4 text-sm font-semibold text-white transition-colors hover:bg-stc-royal-hover whitespace-nowrap"
        >
          Allow marketing cookies
        </button>
      </div>
      <p role="status" className="mt-3 min-h-5 text-sm text-stc-muted">
        {saved}
      </p>
    </section>
  );
}
