import { createHmac } from "crypto";
import { cookies, headers } from "next/headers";

interface FetchApiTypes {
  baseUrl?: string;
  url: string;
  request: RequestInit
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}


// The API reports a failed field-level validation as { message: "Validation
// failed", details: [...] } - the message alone tells a user nothing, so fold the
// first few reasons in. Handles express-validator ({ msg }) and class-validator
// ({ property, constraints }) shapes.
function describeErrorDetails(details: unknown): string {
  if (!Array.isArray(details)) return "";
  const reasons = details
    .map((entry: unknown) => {
      if (typeof entry === "string") return entry;
      const d = entry as { msg?: unknown; constraints?: Record<string, string> } | null;
      if (d?.msg) return String(d.msg);
      if (d?.constraints) return Object.values(d.constraints).join(", ");
      return "";
    })
    .filter(Boolean);
  if (reasons.length === 0) return "";
  const shown = Array.from(new Set(reasons)).slice(0, 4).join("; ");
  return reasons.length > 4 ? shown + "; ..." : shown;
}

// Tells the API which white-label tenant's domain the visitor is on (signed, so it can trust it). {} outside a request.
export async function tenantHostHeaders(): Promise<Record<string, string>> {
  try {
    const host = (await headers()).get("host");
    if (!host) return {};
    const secret = process.env.JWT_SECRET;
    return {
      "X-Tenant-Host": host,
      ...(secret ? { "X-Tenant-Host-Sig": createHmac("sha256", secret).update("tenant-host:" + host).digest("hex") } : {}),
    };
  } catch {
    return {};
  }
}

export default async function fetchAPI<T>({
  baseUrl = process.env.NEXT_PUBLIC_API_URL,
  url,
  request,
}: FetchApiTypes): Promise<[Response | null, null | string]> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    const requestHeaders = new Headers(request.headers || {});
    if (token && !requestHeaders.has("Authorization")) {
      requestHeaders.set("Authorization", `Bearer ${token}`);
    }

    // This is a Next.js-server-to-Express server fetch, so it never carries
    // a browser Origin header - stcbe's tenantOriginMiddleware needs some
    // other signal to know which white-label tenant's domain the visitor is
    // actually on, so we forward the real incoming Host instead. Guarded
    // since headers() throws outside a request-scoped context (e.g.
    // build-time static generation), in which case there's no real visitor
    // to resolve anyway - falls back to the platform's default tenant.
    if (!requestHeaders.has("X-Tenant-Host")) {
      for (const [name, value] of Object.entries(await tenantHostHeaders())) requestHeaders.set(name, value);
    }


    // Forward the visitor's real IP (signed with the secret both sides share) so the API's per-IP rate limits and audit log see the
    // person, not this server - without it every user shares one rate-limit bucket. See stcbe client-ip.middleware.ts.
    try {
      const incoming = await headers();
      // On Netlify the first x-forwarded-for entry can be typed in by the visitor, which would let them dodge every per-IP limit; its own
      // x-nf-client-connection-ip cannot. Vercel is the other way round: it overwrites x-forwarded-for and passes x-nf-* through untouched.
      const netlifyIp = process.env.VERCEL ? null : incoming.get("x-nf-client-connection-ip");
      const visitorIp = netlifyIp || incoming.get("x-forwarded-for")?.split(",")[0]?.trim() || incoming.get("x-real-ip") || "";
      const secret = process.env.JWT_SECRET;
      if (visitorIp && secret && !requestHeaders.has("X-Client-IP")) {
        requestHeaders.set("X-Client-IP", visitorIp);
        requestHeaders.set("X-Client-IP-Sig", createHmac("sha256", secret).update("client-ip:" + visitorIp).digest("hex"));
      }
    } catch {
      // No request-scoped headers (build time) - nothing to forward.
    }

    const controller = new AbortController();
    // Render's free tier can take 30-50s to cold-start after going idle -
    // long enough that a short timeout here reads as a hung/failed login on
    // the very first request after a period of inactivity.
    const timeout = setTimeout(() => controller.abort(), 45000);

    // Every call through this helper is either a mutation or reflects live,
    // per-user authenticated state (this Authorization header, that tenant's
    // Host) - Next.js's default fetch caching would otherwise cache a GET
    // response in production and keep serving it to every subsequent
    // request/user regardless of who's actually asking. `next dev` masks
    // this (it recompiles/invalidates constantly), which is why it only
    // ever showed up after a real production build.
    const res = await fetch(`${baseUrl}${url}`, {
       ...request,
       headers: requestHeaders,
        signal: controller.signal,
        cache: "no-store",
       });

    clearTimeout(timeout);


    // console.log("The response error is ", req)
    if (!res.ok) {
      let errorMessage = 'Request failed';
      try {
        const data = await res.json();
        console.log("The response error is ", data)
        errorMessage = data.message || errorMessage;
        const reasons = describeErrorDetails(data.details);
        if (reasons) errorMessage = `${errorMessage}: ${reasons}`;
      } catch {
        errorMessage = res.statusText || errorMessage;
      }

      if (res.status === 401) {
        throw new Error('Unauthorized');
      }

      throw new Error(errorMessage)
    }

    // The API hands back a fresh token once the current one is a day old and the person is still using the app: swap the cookie so an
    // active user never gets signed out. Cookies can only be written from a server action / route handler - elsewhere (page rendering) this
    // is skipped and the next action does it.
    const refreshed = res.headers.get("x-refreshed-token");
    if (refreshed) {
      try {
        const maxAge = Number(res.headers.get("x-refreshed-token-max-age")) || 60 * 60 * 24;
        (await cookies()).set("token", refreshed, { maxAge, path: "/", httpOnly: true, secure: true, sameSite: "lax" });
      } catch {
        // not allowed in this context
      }
    }

    return [res, null];
  } catch (error) {
    // if ((error as Error).message === 'Unauthorized') {
    //   redirect(ROUTES.AUTH.LOGIN);
    // }
    let message = 'Something went wrong';
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        message = 'Request timed out';
      } else {
        message = error.message;
      }
    } 
    return [null, (error as Error).message];
  }
}
