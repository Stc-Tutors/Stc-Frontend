"use client";

import Link from "next/link";
import { useId } from "react";

// The one consent tick-box used on every public form. A real, required checkbox (works with the keyboard and screen
// readers, and the browser blocks the form until it is ticked), with the policy links opening in a new tab so a
// half-filled form is not lost.
//  - "privacy": for enquiry forms (contact, careers, demo requests) - agrees to the Privacy Policy only.
//  - "terms":   for sign-up forms - agrees to the Terms & Conditions, Refund Policy and Privacy Policy.
export default function ConsentCheckbox({
  kind,
  checked,
  onChange,
  error,
  className = "",
  tone = "light",
}: {
  kind: "privacy" | "terms";
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
  className?: string;
  tone?: "light" | "dark";
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const linkClass =
    tone === "dark"
      ? "font-semibold text-white underline underline-offset-2"
      : "font-semibold text-stc-accent underline underline-offset-2";
  const textClass = tone === "dark" ? "text-white/90" : "text-stc-muted";

  return (
    <div className={className}>
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          required
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[#1800ad]"
        />
        <label htmlFor={id} className={`text-sm leading-relaxed ${textClass}`}>
          {kind === "terms" ? (
            <>
              I agree to the{" "}
              <Link href="/terms" target="_blank" className={linkClass}>
                Terms &amp; Conditions<span className="sr-only"> (opens in a new tab)</span>
              </Link>{" "}
              and{" "}
              <Link href="/refunds" target="_blank" className={linkClass}>
                Refund Policy<span className="sr-only"> (opens in a new tab)</span>
              </Link>
              , and I have read the{" "}
              <Link href="/privacy" target="_blank" className={linkClass}>
                Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
              </Link>
              .
            </>
          ) : (
            <>
              I agree that STC Tutors can use these details to reply to me, as explained in the{" "}
              <Link href="/privacy" target="_blank" className={linkClass}>
                Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
              </Link>
              .
            </>
          )}
        </label>
      </div>
      {error && (
        <p id={errorId} className={`mt-1 text-sm font-medium ${tone === "dark" ? "text-white" : "text-red-700 dark:text-red-300"}`}>
          {error}
        </p>
      )}
    </div>
  );
}
