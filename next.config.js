// next.config.js
/** @type {import('next').NextConfig} */

// Origin of the stcbe API (NEXT_PUBLIC_API_URL is ".../api") - the browser
// talks to it directly for Socket.IO and the CSP report endpoint.
function apiOrigins() {
  try {
    const u = new URL(process.env.NEXT_PUBLIC_API_URL || "");
    const ws = `${u.protocol === "https:" ? "wss:" : "ws:"}//${u.host}`;
    return { http: u.origin, ws, reportUri: `${u.origin}/api/csp-report` };
  } catch {
    return { http: "", ws: "", reportUri: "" };
  }
}

// CANDIDATE Content-Security-Policy, shipped as Report-Only: the browser
// logs what it WOULD block (to stcbe's /api/csp-report) but blocks nothing,
// so nothing can break. Once the reports are clean for a while, switch the
// header name below from Content-Security-Policy-Report-Only to
// Content-Security-Policy to enforce it.
//
// It is a host allowlist, not a nonce policy: script-src still needs
// 'unsafe-inline' for Next's own hydration scripts, because a nonce would
// force every page (including the static marketing pages) to render
// dynamically. What it does enforce once switched on: no scripts from any
// unlisted host, no framing by other sites, no <object>/<base> tricks, forms
// only post to this origin. Hosts below are the ones the app really uses:
// Cloudinary (images, uploads), Paystack (checkout script + popup), Google
// Drive/Docs/Meet and YouTube (embedded resources, recordings, live class).
// Optional: set NEXT_PUBLIC_LIVEKIT_URL (e.g. wss://live.example.com) when
// LiveKit is self-hosted so its host is allowed; returns "" otherwise.
// STC Exams (proctored tests) - a test can be shown in a frame inside the LMS, so its site must be allowed to be framed here and be
// delegated the camera/microphone/screen-share a proctored test asks for. Override when STC serves exams from a custom domain.
const examsOrigin = process.env.NEXT_PUBLIC_STC_EXAMS_ORIGIN || "https://stc-exams.onrender.com";
// STC Exams' web app (where a launch link lands and the test runs) is a different host from its API - both must be framable/permitted.
const examsAppOrigin = process.env.NEXT_PUBLIC_STC_EXAMS_APP_ORIGIN || "https://eta.stctutors.com";

function livekitHost(scheme) {
  const raw = process.env.NEXT_PUBLIC_LIVEKIT_URL;
  if (!raw) return "";
  try {
    return `${scheme}://${new URL(raw).host}`;
  } catch {
    return "";
  }
}

const isDev = process.env.NODE_ENV !== "production";

function contentSecurityPolicy() {
  const api = apiOrigins();
  const directives = {
    "default-src": ["'self'"],
    // 'unsafe-eval' only in dev: React Refresh needs it; a production build does not.
    "script-src": ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : []), "https://js.paystack.co", "https://connect.facebook.net"],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      "https://res.cloudinary.com",
      "https://img.youtube.com",
      "https://drive.google.com",
      "https://*.googleusercontent.com",
      "https://www.facebook.com",
    ],
    // esm.sh: the whiteboard (Excalidraw) loads its handwriting fonts from there unless self-hosted.
    "font-src": ["'self'", "data:", "https://esm.sh"],
    "connect-src": [
      "'self'",
      api.http,
      api.ws,
      "https://esm.sh",
      "https://api.paystack.co",
      "https://checkout.paystack.com",
      "https://api.cloudinary.com",
      "https://www.facebook.com",
      "https://connect.facebook.net",
      // The in-app classroom connects straight to LiveKit (signalling over wss,
      // some fallbacks over https). LiveKit Cloud projects live under
      // livekit.cloud; a self-hosted server's host comes from the env var.
      "wss://*.livekit.cloud",
      "https://*.livekit.cloud",
      livekitHost("wss"),
      livekitHost("https"),
    ].filter(Boolean),
    "frame-src": [
      "https://checkout.paystack.com",
      "https://js.paystack.co",
      "https://drive.google.com",
      "https://docs.google.com",
      "https://meet.google.com",
      "https://www.youtube.com",
      // Videos are embedded in YouTube's privacy-enhanced mode.
      "https://www.youtube-nocookie.com",
      // Paid video lessons hosted on Bunny Stream / Mux play in these signed, expiring embeds.
      "https://iframe.mediadelivery.net",
      "https://player.mux.com",
      // The resource preview dialog frames uploaded PDFs/documents straight from Cloudinary.
      "https://res.cloudinary.com",
      examsOrigin,
      examsAppOrigin,
    ],
    "media-src": ["'self'", "https:", "blob:", "data:"],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'self'"],
  };
  const policy = Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(" ")}`)
    .join("; ");
  return api.reportUri ? `${policy}; report-uri ${api.reportUri}` : policy;
}

const nextConfig = {
  images: {
    // Every uploaded image (tutor headshots, blog covers, service/testimonial
    // images, etc.) is a Cloudinary URL - next/image throws and the whole
    // page crashes to its error boundary for any host not listed here.
    // Confirmed live: the homepage's featured-tutors carousel (a real
    // tutor's Cloudinary headshot) 500'd the entire homepage before this.
    // Note: this is the file Next.js actually loads - a stale next.config.ts
    // sits alongside it (Next prefers .js when both exist) and was silently
    // never read; kept in sync here rather than deleted, out of caution.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
  // The old standalone /dashboard/* wizard, the /auths/* Google-Form-style register pages and the mock payment demo were
  // replaced by the LMS flows (/lms-home/*, /auth/*). Old bookmarks and emailed links land on the real flow instead of a 404.
  // /dashboard/enroll and /dashboard/enrollments[/id] stay as small client shims (they know the user's role).
  async redirects() {
    return [
      { source: "/auths/signin", destination: "/auth/login", permanent: true },
      { source: "/auths/forgotpassword", destination: "/auth/forgot-password", permanent: true },
      { source: "/auths/register/:path*", destination: "/auth/register", permanent: true },
      { source: "/auths/:path*", destination: "/auth/login", permanent: true },
      { source: "/dashboard", destination: "/lms-home", permanent: false },
      // The catalog's own name for this service; the services list links here, the full page lives at tech-training.
      { source: "/services/tech-bootcamp", destination: "/services/tech-training", permanent: false },
      // The old Google Form sign-up pages: sign-up now happens on our own enrolment page.
      { source: "/services/tech-training/register-form", destination: "/enroll?service=tech-bootcamp", permanent: true },
      {
        source: "/services/:slug(academic-tutoring|digital-skills|exam-preparation)/register-form",
        destination: "/enroll?service=:slug",
        permanent: true,
      },
      {
        source: "/dashboard/:path(child-info|payment-history|payment|review|schedule|select-service|signup|subjects|test-payment)",
        destination: "/lms-home",
        permanent: false,
      },
    ];
  },
  // Don't advertise the framework (drops the X-Powered-By: Next.js header).
  poweredByHeader: false,
  // Baseline security headers that cannot break a page: nothing relies on
  // being framed by someone else or sending a referrer's full query string
  // cross-origin (verify-email/reset-password links carry a token).
  // camera/microphone are allowed for this origin ONLY - the in-app live
  // classroom (LiveKit) captures them; disabling them here would make every
  // in-app class fail before the browser even asks. geolocation stays off.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Browsers remember to use HTTPS only for this site (ignored over plain http, so local dev is unaffected). No includeSubDomains: other subdomains are not checked.
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: `camera=(self "${examsOrigin}" "${examsAppOrigin}"), microphone=(self "${examsOrigin}" "${examsAppOrigin}"), display-capture=(self "${examsOrigin}" "${examsAppOrigin}"), fullscreen=(self "${examsOrigin}" "${examsAppOrigin}"), geolocation=()` },
          // Enforced (the full host allowlist). If a legitimate third-party host is blocked, the browser console and
          // /api/csp-report name the directive and host to add in contentSecurityPolicy() above.
          { key: "Content-Security-Policy", value: contentSecurityPolicy() },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
