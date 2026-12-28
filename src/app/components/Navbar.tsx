"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { lmsDashboardPath } from "@/config/routes";
import { useTenantBranding } from "@/contexts/tenant-branding-context";
import { useUser } from "@/contexts/user-context";
import { UserProfileDropdown } from "@/components/user-profile-dropdown";
import { usePageSection } from "@/hooks/use-page-section";
import { HeaderContent, PageSectionKey } from "@/types/content";
import { MARKETPLACE_LINK, ORG_SIGNUP_LINK, withPinnedSiteLinks } from "@/lib/org-signup-link";

// Mirrors Stc-SuperAdmin's DEFAULT_HEADER (page-sections-tab.tsx) - keep in sync.
const DEFAULT_HEADER: HeaderContent = {
  navLinks: [
    { label: "About", href: "/about" },
    { label: "Services", href: "/services" },
    MARKETPLACE_LINK,
    { label: "Blog", href: "/blog" },
    { label: "Careers", href: "/careers" },
    { label: "Contact", href: "/contact" },
    ORG_SIGNUP_LINK,
  ],
  ctaText: "Get Started",
  ctaLink: "/enroll",
  loginText: "Login",
  loginLink: "/auth/login",
};

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { tenant } = useTenantBranding();
  const { user, logout } = useUser();
  const logoUrl = tenant?.branding?.logoUrl;
  const header = usePageSection(PageSectionKey.HEADER, DEFAULT_HEADER);

  const links = (header.linksComplete ? header.navLinks : withPinnedSiteLinks(header.navLinks, (l) => l)).map((link) => ({ path: link.href, label: link.label }));

  // Disable scrolling when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [mobileOpen]);

  // Escape closes the mobile menu, as keyboard users expect.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-[1000] border-b border-stc-border bg-stc-surface/95 backdrop-blur supports-[backdrop-filter]:bg-stc-surface/85">
      <div className="stc-container flex items-center justify-between py-3">
        {/* Logo that acts as home link */}
        <Link href="/" className="relative z-[1001] flex items-center" aria-label="STC Tutors home">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={tenant?.branding?.displayName || tenant?.name || "Logo"} className="h-11 w-auto" />
          ) : (
            <>
              <Image src="/image/logo_black.png" alt="STC Tutors" width={147} height={26} priority className={`h-7 w-auto dark:hidden ${mobileOpen ? "hidden" : ""}`} />
              <Image src="/image/logo_white.png" alt="" width={147} height={26} className={`h-7 w-auto ${mobileOpen ? "block" : "hidden dark:block"}`} />
            </>
          )}
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          <ul className="flex items-center gap-6">
            {links.map((link) => {
              const active = pathname.startsWith(link.path);
              return (
                <li key={link.path}>
                  <Link
                    href={link.path}
                    aria-current={active ? "page" : undefined}
                    className={`group relative py-2 text-[0.95rem] font-medium transition-colors duration-200 ${active ? "text-stc-accent" : "text-stc-ink hover:text-stc-accent"}`}
                  >
                    {link.label}
                    <span
                      aria-hidden
                      className={`absolute -bottom-0.5 left-0 h-0.5 w-full origin-left bg-stc-cyan transition-transform duration-300 motion-reduce:transition-none ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
          {user ? (
            <UserProfileDropdown />
          ) : (
            <div className="flex items-center gap-4">
              <Link href={header.loginLink} className="text-[0.95rem] font-medium text-stc-ink transition-colors hover:text-stc-accent">
                {header.loginText}
              </Link>
              <Link
                href={header.ctaLink}
                className="inline-flex min-h-11 items-center rounded-full bg-stc-royal px-5 py-2 font-semibold text-white transition-colors duration-200 hover:bg-stc-royal-hover whitespace-nowrap"
              >
                {header.ctaText}
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="relative z-[1001] flex size-11 items-center justify-center rounded-full md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
        >
          {mobileOpen ? <X className="size-6 text-white" aria-hidden /> : <Menu className="size-6 text-stc-ink" aria-hidden />}
        </button>

        {/* Mobile Menu Overlay */}
        <div
          id="mobile-menu"
          className={`fixed inset-0 z-[1000] flex h-lvh flex-col overflow-y-auto bg-stc-deep px-6 pb-16 pt-24 transition-opacity duration-300 md:hidden ${mobileOpen ? "visible opacity-100" : "invisible opacity-0"}`}
          data-lenis-prevent
        >
          <ul className="my-auto flex flex-col gap-5">
            {links.map((link) => (
              <li key={link.path}>
                <Link
                  href={link.path}
                  className={`font-display text-3xl font-semibold ${pathname.startsWith(link.path) ? "text-stc-cyan" : "text-white"}`}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {user ? (
              <>
                <li>
                  <Link href={lmsDashboardPath(user.role)} className="font-display text-3xl font-semibold text-white" onClick={() => setMobileOpen(false)}>
                    Dashboard
                  </Link>
                </li>
                <li className="pt-4">
                  <button
                    type="button"
                    className="inline-flex min-h-12 items-center rounded-full bg-stc-cyan px-7 font-semibold text-stc-deep whitespace-nowrap"
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                    }}
                  >
                    Log out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link href={header.loginLink} className="font-display text-3xl font-semibold text-white" onClick={() => setMobileOpen(false)}>
                    {header.loginText}
                  </Link>
                </li>
                <li className="pt-4">
                  <Link
                    href={header.ctaLink}
                    className="inline-flex min-h-12 items-center rounded-full bg-stc-cyan px-7 font-semibold text-stc-deep whitespace-nowrap"
                    onClick={() => setMobileOpen(false)}
                  >
                    {header.ctaText}
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
