import React from "react";
import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { UserProvider } from "@/contexts/user-context";
import { TenantBrandingProvider } from "@/contexts/tenant-branding-context";
import TermsGateModal from "@/components/terms-gate-modal";
import OnboardingTour from "@/components/onboarding-tour/onboarding-tour";
import PushNotificationRegistrar from "@/components/push-notification-registrar";
import WebPushRegistrar from "@/components/web-push-registrar";
import AppBadgeSync from "@/components/app-badge-sync";
import RealtimeSync from "@/components/realtime-sync";
import ContactUsWidget from "@/components/contact-us-widget";
import DisplayPrefsScript from "@/components/shared/display-prefs-script";
import ReferralCapture from "@/components/referral-capture";
import DocumentTitle from "@/components/shared/document-title";
import { STC_SITE_DESCRIPTION } from "@/lib/motto";
import { SHARE_IMAGE } from "@/lib/share-image";


export const metadata: Metadata = {
  // Lets pages declare relative canonical/OG URLs.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.stctutors.com"),
  // "./" resolves against metadataBase per page, so every page names its own canonical URL (apex/www and query-string variants collapse).
  alternates: { canonical: "./" },
  title: { default: "STC Tutors", template: "%s | STC Tutors" },
  description: STC_SITE_DESCRIPTION,
  // No title/description here on purpose: each page's own are used in its link preview.
  openGraph: { siteName: "STC Tutors", type: "website", images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", images: [SHARE_IMAGE] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <TenantBrandingProvider>
        <UserProvider>
          {/* suppressHydrationWarning only ignores a mismatch on this element's own
              attributes (not its children) - the standard fix for a browser
              extension (Grammarly, Dark Reader, etc.) injecting attributes like
              data-gr-ext-installed into <body> before React hydrates. Harmless and
              unrelated to any app code; this just stops it being flagged as an error. */}
          <body className="min-h-svh flex flex-col " suppressHydrationWarning>
            <DisplayPrefsScript />
            <DocumentTitle />
            <ReferralCapture />
            {children}
            {/* Mandatory for every role, on top of any page - see TermsGateModal. */}
            <TermsGateModal />
            {/* First-login walkthrough - gates itself on hasCompletedTour, see OnboardingTour. */}
            <OnboardingTour />
            <PushNotificationRegistrar />
            <WebPushRegistrar />
            <AppBadgeSync />
            <RealtimeSync />
            {/* "Need help?" - call / WhatsApp / email / support, with details per audience - see ContactUsWidget. */}
            <ContactUsWidget />
            <Toaster position="top-right" />
          </body>
        </UserProvider>
      </TenantBrandingProvider>
    </html>
  );
}