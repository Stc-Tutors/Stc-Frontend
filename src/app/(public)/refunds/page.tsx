import type { Metadata } from "next";
import Footer from "@/app/components/Footer";
import LegalDocument from "@/components/legal/LegalDocument";
import { LEGAL_LAST_UPDATED, REFUND_INTRO, REFUND_SECTIONS } from "@/constants/legal-content";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "How to cancel STC Tutors lessons or courses, the 14-day money-back right, and wallet credit.",
};

export default function RefundPolicyPage() {
  return (
    <>
      <main>
        <LegalDocument title="Refund Policy" intro={REFUND_INTRO} lastUpdated={LEGAL_LAST_UPDATED} sections={REFUND_SECTIONS} currentHref="/refunds" />
      </main>
      <Footer />
    </>
  );
}
