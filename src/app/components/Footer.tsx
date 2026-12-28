"use client";
import Link from "next/link";
import Image from "next/image";
import { lmsDashboardPath } from "@/config/routes";
import { usePageSection } from "@/hooks/use-page-section";
import { useUser } from "@/contexts/user-context";
import { FooterContent, PageSectionKey } from "@/types/content";
import { AGENT_LINK, MARKETPLACE_LINK, ORG_SIGNUP_LINK, withAgentLink, withPinnedSiteLinks } from "@/lib/org-signup-link";
import { SiteIcon } from "@/lib/site-icon";
import { STC_MOTTO_LEAD, STC_MOTTO_TAIL } from "@/lib/motto";
import { BUSINESS, businessLegalLine } from "@/constants/business";

const DEFAULT_FOOTER: FooterContent = {
  copyrightName: "STC Tutors",
  socialLinks: [
    { platform: "Facebook", url: "https://web.facebook.com/stctutors" },
    { platform: "TikTok", url: "https://www.tiktok.com/@stctutors" },
    { platform: "Instagram", url: "https://instagram.com/stctutors" },
    { platform: "LinkedIn", url: "https://www.linkedin.com/company/stctutors" },
  ],
  companyLinks: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Services", href: "/services" },
    MARKETPLACE_LINK,
    { label: "Blog", href: "/blog" },
    { label: "Careers", href: "/careers" },
    AGENT_LINK,
    { label: "Contact", href: "/contact" },
    ORG_SIGNUP_LINK,
  ],
  partners: [
    { name: "Apps & Scripts", logoUrl: "/image/apps&scripts.jpg", url: "https://appsandscripts.tech" },
  ],
  loginText: "Login",
  loginLink: "/auth/login",
  registerText: "Get Started",
  dashboardText: "Dashboard",
  logoutText: "Log out",
  companyHeading: "Company",
  partnersHeading: "Partners",
  rightsText: "All rights reserved.",
  termsText: "Terms & Conditions",
  privacyText: "Privacy Policy",
  poweredByText: "Powered by STATCOMM TC LIMITED",
  tagline: STC_MOTTO_LEAD,
  taglineHighlight: STC_MOTTO_TAIL,
  registerLink: "/enroll",
};

export default function Footer() {
  const content = usePageSection(PageSectionKey.FOOTER, DEFAULT_FOOTER);
  const { user, logout } = useUser();

  const pill = "inline-flex min-h-11 items-center rounded-full px-6 font-semibold transition-colors duration-200";

  return (
    <footer className="bg-stc-deep px-6 pb-6 pt-10 text-white">
      <div className="mx-auto max-w-7xl">
        {/* Closing line + account actions */}
        <div className="grid gap-6 border-b border-white/15 pb-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <Image src="/image/logo_white.png" alt="STC Tutors" width={147} height={26} className="h-7 w-auto" />
            {(content.tagline || content.taglineHighlight) && (
              <p className="mt-4 font-display text-2xl font-bold leading-tight sm:text-3xl">
                {content.tagline}
                {content.tagline && content.taglineHighlight && " - "}
                {content.taglineHighlight && <span className="text-stc-cyan">{content.taglineHighlight}.</span>}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            {user ? (
              <>
                <Link href={lmsDashboardPath(user.role)} className={`${pill} bg-stc-cyan text-stc-deep hover:bg-white`}>
                  {content.dashboardText}
                </Link>
                <button type="button" onClick={logout} className={`${pill} border border-white/30 hover:bg-white/10`}>
                  {content.logoutText}
                </button>
              </>
            ) : (
              <>
                <Link href={content.registerLink || "/enroll"} className={`${pill} bg-stc-cyan text-stc-deep hover:bg-white`}>
                  {content.registerText}
                </Link>
                <Link href={content.loginLink} className={`${pill} border border-white/30 hover:bg-white/10`}>
                  {content.loginText}
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="grid gap-8 py-8 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-stc-cyan">{content.companyHeading}</h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 sm:grid-cols-3">
              {(content.linksComplete ? content.companyLinks : withAgentLink(withPinnedSiteLinks(content.companyLinks, (l) => l), (l) => l)).map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-white/80 transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-stc-cyan">Follow us</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {content.socialLinks.map((social) => (
                <li key={social.platform + social.url}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.platform} (opens in a new tab)`}
                    className="flex size-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-stc-cyan hover:bg-stc-cyan hover:text-stc-deep"
                  >
                    <SiteIcon value={social.icon || social.platform} size={17} fallback="globe" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {content.partners.length > 0 && (
            <div className="lg:col-span-4">
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-stc-cyan">{content.partnersHeading}</h2>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                {content.partners.map((partner) => (
                  <a key={partner.name} href={partner.url} target="_blank" rel="noopener noreferrer" aria-label={`${partner.name} (opens in a new tab)`} className="rounded-lg bg-white p-2 transition-opacity hover:opacity-85">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={partner.logoUrl} alt="" loading="lazy" decoding="async" className="h-8 w-auto" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 border-t border-white/15 pt-5 text-sm text-white/70 md:flex-row md:items-center md:justify-between">
          <div>
            <p>
              © {new Date().getFullYear()} {content.copyrightName}. {content.rightsText}
            </p>
            {/* Who runs the site: fixed here (not editable in Site Content) so it is always shown and always right. */}
            <p className="mt-1">
              {BUSINESS.tradingName} is run by {businessLegalLine()}, {BUSINESS.address}.
            </p>
            {content.poweredByText && <p className="mt-1">{content.poweredByText}</p>}
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><Link href="/terms" className="hover:text-white">{content.termsText}</Link></li>
            <li><Link href="/privacy" className="hover:text-white">{content.privacyText}</Link></li>
            <li><Link href="/cookies" className="hover:text-white">Cookie Policy</Link></li>
            <li><Link href="/refunds" className="hover:text-white">Refund Policy</Link></li>
            <li><Link href="/cookies#settings" className="hover:text-white">Cookie settings</Link></li>
            <li><Link href="/downloads" className="hover:text-white">Download the app</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
