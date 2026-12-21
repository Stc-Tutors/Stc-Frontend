// Remembers the referral / STC Agent code from a shared link (?ref=TUNDE on any page) so it is still filled in when the
// visitor reaches a sign-up form later in the visit, or comes back within 30 days. Only the code is kept, in this browser.
const KEY = "stc_ref";
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export function rememberRef(code: string | null | undefined): void {
  const value = (code ?? "").trim().slice(0, 64);
  if (!value || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ code: value, at: Date.now() }));
  } catch {
    // Storage blocked (private mode): the code in the link itself still works.
  }
}

export function getRememberedRef(): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return "";
    const { code, at } = JSON.parse(raw) as { code?: string; at?: number };
    if (!code || !at || Date.now() - at > MAX_AGE_MS) {
      window.localStorage.removeItem(KEY);
      return "";
    }
    return code;
  } catch {
    return "";
  }
}
