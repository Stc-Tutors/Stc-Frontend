"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CalendarX, Lock, MessageCircleWarning, ShieldCheck } from "lucide-react";

// Brief, plain-language callouts a parent should see once, right before
// paying - deliberately shorter/more scannable than the full Terms &
// Conditions/Privacy Policy links already in the Review step's checkboxes,
// which most people skim past. The notice window mirrors the family default
// in RescheduleNoticeSettings (super-admin configurable - see
// lib/schedule-gate.ts's DEFAULT_FAMILY_NOTICE_HOURS) rather than a generic
// legal boilerplate; this is informational copy only, not itself dynamic.
const CONSENT_POINTS: { icon: typeof Lock; title: string; body: ReactNode }[] = [
  {
    icon: CalendarX,
    title: "Class cancellations & rescheduling",
    body: "Reschedule or cancel at least 12 hours before a class to avoid it counting as missed. Requests inside that window still go through, but need admin approval first.",
  },
  {
    icon: Lock,
    title: "Privacy",
    body: (
      <>
        Your child&apos;s information is used only to match a tutor and run their classes. It is never sold, and is only
        visible to their tutor and the STC staff who run their classes. See our{" "}
        <Link href="/privacy" target="_blank" className="font-medium text-blue-700 underline">
          Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
        </Link>
        .
      </>
    ),
  },
  {
    icon: MessageCircleWarning,
    title: "Talking to tutors",
    body: "Keep all communication inside STC's messaging and classroom tools. Please don't exchange personal contact details to arrange lessons outside the platform.",
  },
  {
    icon: ShieldCheck,
    title: "Payment & refunds",
    // The 14-day right to cancel, and the family's express request to start within it (so delivered classes can be
    // charged for if they cancel), must be shown before payment. Keep in step with REFUND_SECTIONS in legal-content.ts.
    body: (
      <>
        Payment confirms this enrollment and the schedule you selected. You can cancel within 14 days of paying and get
        your money back, less any classes already delivered. By agreeing, you ask us to start classes straight away,
        within those 14 days. After 14 days, classes you have not had become wallet credit. See our{" "}
        <Link href="/refunds" target="_blank" className="font-medium text-blue-700 underline">
          Refund Policy<span className="sr-only"> (opens in a new tab)</span>
        </Link>
        .
      </>
    ),
  },
];

interface PaymentConsentModalProps {
  open: boolean;
  onAgree: () => void;
  onOpenChange: (open: boolean) => void;
  isSubmitting?: boolean;
}

export default function PaymentConsentModal({ open, onAgree, onOpenChange, isSubmitting }: PaymentConsentModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-md"
        // A consent step shouldn't be dismissible by an accidental outside
        // tap/scroll or Escape while the parent is still reading it - only
        // the explicit "Go back"/"I Agree" buttons below should close this,
        // so a stray dismissal can't be mistaken for having agreed (or for
        // having cancelled) partway through submitting the enrollment.
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Before you pay</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-1">
          {CONSENT_POINTS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex gap-3">
              <Icon aria-hidden="true" className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">{title}</p>
                <div className="text-sm text-gray-700">{body}</div>
              </div>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Go back
          </Button>
          <Button onClick={onAgree} disabled={isSubmitting}>
            {isSubmitting ? "Processing..." : "I agree - go to payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
