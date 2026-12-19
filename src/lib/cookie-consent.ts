// The visitor's choice about marketing cookies (today only the Meta Pixel on /go campaign pages).
// Kept in localStorage for 6 months, then asked again. Essential storage needs no consent and is not covered here.
// Everything here is a safe no-op on the server.

export type CookieChoice = "accepted" | "rejected";

const KEY = "stc-cookie-consent";
const MAX_AGE_MS = 182 * 24 * 60 * 60 * 1000; // about 6 months
export const COOKIE_CONSENT_EVENT = "stc-cookie-consent-change";
export const OPEN_COOKIE_SETTINGS_EVENT = "stc-open-cookie-settings";

export function getCookieChoice(): CookieChoice | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { choice?: unknown; at?: unknown };
    if ((saved.choice !== "accepted" && saved.choice !== "rejected") || typeof saved.at !== "number") return null;
    if (Date.now() - saved.at > MAX_AGE_MS) {
      window.localStorage.removeItem(KEY);
      return null;
    }
    return saved.choice;
  } catch {
    return null;
  }
}

export function hasMarketingConsent(): boolean {
  return getCookieChoice() === "accepted";
}

export function setCookieChoice(choice: CookieChoice) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ choice, at: Date.now() }));
  } catch {
    // Storage blocked: the choice lasts for this page only, and marketing stays off unless accepted again.
  }
  if (choice === "rejected") stopMarketing();
  window.dispatchEvent(new CustomEvent<CookieChoice>(COOKIE_CONSENT_EVENT, { detail: choice }));
}

// Withdrawal: tell an already-loaded pixel to stop sending, and delete Meta's cookies from this site.
function stopMarketing() {
  const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
  if (typeof fbq === "function") fbq("consent", "revoke");
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.replace(/^www\./, "")}`];
  for (const name of ["_fbp", "_fbc"]) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
}

// Opens the cookie notice again where one is mounted (the campaign pages).
export function openCookieSettings() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
}
