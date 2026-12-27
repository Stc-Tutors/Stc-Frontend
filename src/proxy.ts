import { NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { ROUTES } from "./config/routes";
import { UserRole } from "./types/user";
import { ADMIN_ROLES, isSuperOrAlmighty } from "./lib/roles";

// HOD status is additive (see stcbe's HodService.assign) - a Tutor or Admin
// keeps their own role and simply gains hodScopes on top, so these shared
// pages (all under /lms-home/admin, self-gated by hodAssignment/permission)
// need to stay reachable for UserRole.TUTOR too, not just ADMIN_ROLES.
// Checked before the general "/lms-home/admin" entry below since
// Object.keys(...).find() takes the first (most specific) match.
const HOD_SHARED_PAGE_ROLES = [...ADMIN_ROLES, UserRole.HOD, UserRole.TUTOR];

const ROLE_SECTION_PREFIX: Record<string, UserRole[]> = {
  "/lms-home/admin/tutor-applications": HOD_SHARED_PAGE_ROLES,
  "/lms-home/admin/hod-reports": HOD_SHARED_PAGE_ROLES,
  "/lms-home/admin/hod-unassigned-queue": HOD_SHARED_PAGE_ROLES,
  "/lms-home/admin/hod-tutors": HOD_SHARED_PAGE_ROLES,
  "/lms-home/admin/hod-schedule": HOD_SHARED_PAGE_ROLES,
  "/lms-home/admin/partner": HOD_SHARED_PAGE_ROLES,
  "/lms-home/student": [UserRole.STUDENT],
  "/lms-home/tutor": [UserRole.TUTOR],
  "/lms-home/parent": [UserRole.PARENT],
  "/lms-home/org": [UserRole.ORG_OWNER, UserRole.ORG_STAFF],
  // UserRole.HOD included so a legacy dedicated-HOD account (no Tutor/Admin
  // base role) can reach its own ROLE_DASHBOARD target below instead of
  // redirect-looping against this very prefix.
  "/lms-home/admin": [...ADMIN_ROLES, UserRole.HOD],
};

const ROLE_DASHBOARD: Record<UserRole, string> = {
  [UserRole.STUDENT]: "/lms-home/student/dashboard",
  [UserRole.TUTOR]: "/lms-home/tutor/dashboard",
  [UserRole.PARENT]: "/lms-home/parent/dashboard",
  [UserRole.HOD]: "/lms-home/admin/dashboard",
  [UserRole.STC_ADMIN]: "/lms-home/admin/dashboard",
  [UserRole.TUTOR_ADMIN]: "/lms-home/admin/dashboard",
  // Super admins (and the platform-owner Almighty Admin) manage the platform
  // from the separate Super Admin app; within this app they're treated as admins.
  [UserRole.SUPER_ADMIN]: "/lms-home/admin/dashboard",
  [UserRole.ALMIGHTY_ADMIN]: "/lms-home/admin/dashboard",
  [UserRole.ORG_OWNER]: "/lms-home/org/dashboard",
  [UserRole.ORG_STAFF]: "/lms-home/org/dashboard",
};

// role's section base, e.g. "/lms-home/student" - every ROLE_DASHBOARD entry
// is "<section base>/dashboard", so this just strips that suffix instead of
// hand-maintaining a second role map.
function roleSectionBase(role: UserRole): string {
  return ROLE_DASHBOARD[role].replace(/\/dashboard$/, "");
}

// Role-agnostic shortcuts - Stc-Mobile's native bottom nav bar links here
// (it has no way to know the signed-in user's role, since that only lives
// in the WebView's own JS/cookie state) and relies on this proxy to resolve
// them to the actual role-specific page. Bare "/lms-home" used to just fall
// through to Next's 404 (no page.tsx there) for anyone already authenticated -
// the unauthenticated case was already covered by the isPublicPage redirect
// below.
const ROLE_HOME_SHORTCUTS: Record<string, (role: UserRole) => string> = {
  "/lms-home": (role) => ROLE_DASHBOARD[role],
  "/lms-home/": (role) => ROLE_DASHBOARD[role],
  "/lms-home/messages": (role) => `${roleSectionBase(role)}/messages`,
  "/lms-home/notification": (role) => `${roleSectionBase(role)}/notification`,
  "/lms-home/profile": (role) => `${roleSectionBase(role)}/profile`,
  // Referral emails/notifications link here without knowing the role.
  "/lms-home/refer-earn": (role) => `${roleSectionBase(role)}/refer-earn`,
};

const publicPaths = [
  "/",
  "/about",
  "/contact",
  "/privacy-policy",
  // The legal pages must open for logged-out visitors (they are linked from the registration and application forms).
  "/terms",
  "/privacy",
  "/cookies",
  "/refunds",
  "/services",
  "/program",
  "/blog",
  "/careers",
  // STC Agents: the public "become an agent" page (/agents) and an agent's private, no-login page (/agent/<token>).
  "/agent",
  // The public Marketplace: STC's courses with prices, for logged-out visitors.
  "/marketplace",
  "/verify",
  // The public directory of organisations with STC-sponsored marketing.
  "/tutoring-services",
  // Crawlers fetch these with no session; without them they were bounced to the login page.
  "/robots.txt",
  "/sitemap.xml",
  // A parent confirming their 16-17 year old's account (emailed link). Outside /auth so a signed-in parent is not bounced away.
  "/guardian-consent",
  // Token-link pages for people who never have an account: an external
  // referee opening the reference-check email (/reference/<application>/<slot>
  // ?token=...) and anyone opening a Special Course's shared registration
  // link. Without these the proxy bounced them to the login page.
  "/reference",
  "/.well-known",
  "/courses/register",
  // Campaign landing pages (/go/<slug>) - a marketing link meant for
  // logged-out visitors. Without this the proxy bounced them to login.
  "/go",
  // First-time enrolment: account + enrolment + payment on one stepped page, open to logged-out visitors.
  "/enroll",
  // LiveKit's recorder page (public/egress/room-composite.html) - a static
  // file, but this middleware's matcher doesn't exempt public/ files, only the
  // prefixes listed there. LiveKit's own headless browser loads this with no
  // session cookie, so without this entry it would be bounced to /auth/login
  // before the file ever loads, and every recording would fail.
  "/egress",
  // The browser-push service worker: the browser fetches it on its own, so it must open without the login redirect.
  "/sw.js",
  // The app downloads page is public.
  "/downloads",
  // "Run your tutoring service on STC" signup for organisations and individuals.
  "/organisations",
  // Organisations' own pages (/o/<slug>). Trailing slash so it can't open up other paths starting with "/o".
  "/o/",
];

async function getRoleFromToken(token: string): Promise<UserRole | null> {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    return (payload.role as UserRole) ?? null;
  } catch {
    return null;
  }
}

export async function proxy(request: Request) {
  const pathname = new URL(request.url).pathname;

  // The policy page lives at /privacy; /privacy-policy is the name people (and older links) guess. A real 308, not a page.
  if (pathname === "/privacy-policy") {
    return NextResponse.redirect(new URL("/privacy", request.url), 308);
  }

  const isAuthPage = pathname.startsWith("/auth");
  const isPublicPage =
    pathname === "/" || publicPaths.some((publicPath) => publicPath !== "/" && pathname.startsWith(publicPath));

  const token = request.headers
    .get("cookie")
    ?.split("; ")
    .find((row) => row.startsWith("token="))
    ?.split("=")[1];

  const role = token ? await getRoleFromToken(token) : null;
  const isAuthenticated = !!role;

  // A family signed in from the enrolment page (/enroll) is still unverified - the link in their email must open, not bounce
  // them to a dashboard that is waiting on exactly that verification.
  if (isAuthPage && isAuthenticated && !pathname.startsWith("/auth/verify-email")) {
    return Response.redirect(new URL(ROLE_DASHBOARD[role], request.url));
  }

  if (!isAuthPage && !isAuthenticated && !isPublicPage) {
    return Response.redirect(new URL(ROUTES.AUTH.LOGIN, request.url));
  }

  if (isAuthenticated && role) {
    const shortcut = ROLE_HOME_SHORTCUTS[pathname];
    if (shortcut) return Response.redirect(new URL(shortcut(role), request.url));
  }

  if (isAuthenticated && role && !isSuperOrAlmighty(role)) {
    const matchedPrefix = Object.keys(ROLE_SECTION_PREFIX).find((prefix) => pathname.startsWith(prefix));
    if (matchedPrefix && !ROLE_SECTION_PREFIX[matchedPrefix].includes(role)) {
      return Response.redirect(new URL(ROLE_DASHBOARD[role], request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|image|video).*)"],
};
