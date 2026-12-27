"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useUser } from "@/contexts/user-context";
import { AcceptTermsAction } from "@/server/auth";
import { GetSiteContentAction } from "@/reads/site-content";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import { Loader2 } from "lucide-react";
import { TERMS_CONTENT_KEY, TERMS_INTRO, TERMS_SECTIONS, legalSectionsToText } from "@/constants/legal-content";
// Small epsilon so the button unlocks even if rounding/subpixel scroll never
// quite reaches an exact 0 gap at the bottom of the content.
const SCROLL_EPSILON_PX = 8;

// Mandatory, full-screen, un-dismissable T&C gate - shown to every role the
// very first time they log in (or whenever the terms content in the CMS
// changes after they last agreed). Built as a hand-rolled fixed-position
// overlay rather than the Radix Dialog primitive, since Radix closes on
// overlay-click/Escape by default and this must not be dismissible until
// the user has scrolled to the bottom and agreed.
export default function TermsGateModal() {
  const { user, updateUser } = useUser();
  const [content, setContent] = useState<string | null>(null);
  const [canAgree, setCanAgree] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const shouldShow = !!user && user.termsAccepted === false;

  // Move focus into the dialog when it opens, so keyboard and screen-reader users start on it.
  useEffect(() => {
    if (shouldShow) headingRef.current?.focus();
  }, [shouldShow]);

  // Text short enough to fit without scrolling (large screens, Super Admin's own shorter Terms) has nothing to scroll:
  // the button used to stay locked forever in that case.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || content === null) return;
    if (el.scrollHeight <= el.clientHeight + SCROLL_EPSILON_PX) setCanAgree(true);
  }, [content]);

  useEffect(() => {
    if (!shouldShow) return;
    (async () => {
      const [res] = await GetSiteContentAction();
      const terms = res?.data?.find((c) => c.key === TERMS_CONTENT_KEY);
      // Terms saved in Site Content win; otherwise the built-in Terms (the same text the public /terms page shows) -
      // it used to say "being updated", so a new user was asked to agree to nothing.
      setContent(terms?.value?.trim() || legalSectionsToText(TERMS_INTRO, TERMS_SECTIONS));
    })();
  }, [shouldShow]);

  if (!shouldShow) return null;

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - SCROLL_EPSILON_PX) {
      setCanAgree(true);
    }
  };

  // Keep Tab and Shift+Tab inside the dialog: the page behind it cannot be used until the Terms are agreed.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !dialogRef.current) return;
    const focusable = Array.from(
      dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    );
    if (focusable.length === 0) return;
    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    if (e.shiftKey && (document.activeElement === first || document.activeElement === headingRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const handleAgree = async () => {
    setIsSubmitting(true);
    const [res, error] = await AcceptTermsAction();
    setIsSubmitting(false);
    if (res) {
      ToastSuccess("Thanks - you're all set.");
      updateUser({ termsAccepted: true });
    }
    if (error) {
      ToastError(error);
    }
  };

  return (
    <div data-terms-gate className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/80 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="terms-gate-title"
        aria-describedby="terms-gate-help"
        onKeyDown={handleKeyDown}
        className="relative w-full max-w-2xl max-h-[85svh] rounded-2xl bg-white shadow-2xl flex flex-col"
      >
        <div className="px-6 py-4 border-b">
          <h2 id="terms-gate-title" ref={headingRef} tabIndex={-1} className="rounded text-xl font-bold text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
            Terms & Conditions
          </h2>
          <p id="terms-gate-help" className="text-sm text-gray-600 mt-1">
            Please read to the end and agree before continuing. Our{" "}
            <Link href="/privacy" target="_blank" className="font-medium text-blue-700 underline">
              Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
            </Link>{" "}
            and{" "}
            <Link href="/refunds" target="_blank" className="font-medium text-blue-700 underline">
              Refund Policy<span className="sr-only"> (opens in a new tab)</span>
            </Link>{" "}
            also apply.
          </p>
        </div>

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          // Focusable so keyboard users can scroll it with the arrow keys, Page Down and End.
          tabIndex={0}
          role="region"
          aria-label="Terms and Conditions text"
          className="flex-1 overflow-y-auto px-6 py-4 whitespace-pre-wrap text-sm text-gray-700 leading-relaxed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-700"
        >
          {content === null ? (
            <div className="flex items-center justify-center py-12 text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              Loading...
            </div>
          ) : (
            content
          )}
        </div>

        <div className="px-6 py-4 border-t flex items-center justify-between gap-4">
          <p className="text-sm text-gray-600" aria-live="polite">
            {canAgree ? "You've reached the end." : "Scroll to the bottom to continue (or use the arrow keys in the text)."}
          </p>
          <button
            type="button"
            onClick={handleAgree}
            disabled={!canAgree || isSubmitting}
            className="min-h-11 px-6 py-2 rounded-lg bg-blue-700 text-white font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-800 transition flex items-center gap-2 whitespace-nowrap"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            I agree - continue
          </button>
        </div>
      </div>
    </div>
  );
}
