import fetchAPI from "@/lib/fetch";

export const dynamic = "force-dynamic";

const HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const refuse = (error: string, status: number) => new Response(JSON.stringify({ error }), { status, headers: HEADERS });

// The browser's reads (src/reads through lib/read-api.ts), passed to the API with the signed-in person's cookie token. GET only, and only
// for this site's own scripts: another site cannot send the X-STC-Read header, so it cannot make a visitor's browser call the API.
export async function GET(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (request.headers.get("x-stc-read") !== "1" || (site && site !== "same-origin")) return refuse("Not allowed", 403);

  const { pathname, search } = new URL(request.url);
  const path = pathname.slice(pathname.indexOf("/api/read/") + "/api/read".length);
  if (decodeURIComponentSafe(path).split(/[/\\]/).includes("..")) return refuse("Not found", 404);

  const [res, error] = await fetchAPI({ url: path + search, request: { method: "GET", headers: { "Content-Type": "application/json" } } });
  if (!res) return refuse(error ?? "Request failed", error === "Unauthorized" ? 401 : 400);
  return new Response(await res.text(), { headers: HEADERS });
}

function decodeURIComponentSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
