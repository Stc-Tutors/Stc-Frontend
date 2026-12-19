"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { META_PIXEL_ID } from "@/lib/meta-pixel";
import { COOKIE_CONSENT_EVENT, hasMarketingConsent } from "@/lib/cookie-consent";

type Fbq = (...a: unknown[]) => void;

// Meta Pixel for STC's campaign pages (/go/<slug>) only, and only after the visitor accepts marketing cookies
// (CookieConsentBanner). The base snippet fires the first PageView; later navigations inside the campaign pages
// are tracked on pathname change. Automatic history tracking and automatic page scanning are switched off, so
// once the visitor leaves the campaign page nothing more is sent.
export default function MetaPixel() {
  const pathname = usePathname();
  const first = useRef(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const sync = () => {
      const ok = hasMarketingConsent();
      setAllowed(ok);
      // Accepted again after a withdrawal in the same visit: lift the revoke on the already-loaded pixel.
      const fbq = (window as unknown as { fbq?: Fbq }).fbq;
      if (ok && typeof fbq === "function") fbq("consent", "grant");
    };
    sync();
    window.addEventListener(COOKIE_CONSENT_EVENT, sync);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, sync);
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!hasMarketingConsent()) return;
    (window as unknown as { fbq?: Fbq }).fbq?.("track", "PageView");
  }, [pathname]);

  if (!META_PIXEL_ID || !allowed) return null;

  return (
    <Script id="meta-pixel" strategy="afterInteractive">
      {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq.disablePushState=true;fbq('set','autoConfig',false,'${META_PIXEL_ID}');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`}
    </Script>
  );
}
