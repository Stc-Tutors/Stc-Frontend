import type { Metadata } from "next";
import Footer from "@/app/components/Footer";
import LegalDocument from "@/components/legal/LegalDocument";
import CookieSettings from "@/components/legal/CookieSettings";
import { COOKIE_INTRO, COOKIE_SECTIONS, COOKIE_LAST_UPDATED } from "@/constants/legal-content";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "The cookies STC Tutors uses, why, and how to change your choice.",
};

export default function CookiePolicyPage() {
  return (
    <>
      <main>
        <LegalDocument title="Cookie Policy" intro={COOKIE_INTRO} lastUpdated={COOKIE_LAST_UPDATED} sections={COOKIE_SECTIONS} currentHref="/cookies">
          <CookieSettings />
        </LegalDocument>
      </main>
      <Footer />
    </>
  );
}
