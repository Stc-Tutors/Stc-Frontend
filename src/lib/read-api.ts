import type { ApiResponse } from "./fetch";

export type { ApiResponse };

// The browser's half of "#fetch" (see "imports" in package.json): the functions in src/reads run in the browser through this file, and
// in server components, server actions and route handlers through lib/fetch.ts.
//
// Next sends Server Actions one at a time, so a page with ten reads used to wait for ten round trips in a row. Reads made here go to the
// ordinary /api/read route instead, which the browser requests in parallel.
//
// Same signature and answers as fetchAPI: [response, null] or [null, message]; it never throws.

// Answers from the same endpoint are handed back in the order they were asked for, as they were with Server Actions, so a slow old
// search or filter can never overwrite the newer one. Different endpoints never wait for each other.
const lastForEndpoint = new Map<string, Promise<unknown>>();

const endpointOf = (url: string) => url.split("?")[0].replace(/[0-9a-f]{24}/gi, ":id");

// The same address asked for again within a blink (several widgets of one page mounting together) shares one request. Kept this short
// so that a reload after a change can never be handed an answer from before it.
const SHARE_MS = 100;
const justAsked = new Map<string, { at: number; answer: Promise<Answer> }>();
type Answer = { body: string } | { error: string };

function ask(url: string): Promise<Answer> {
  const recent = justAsked.get(url);
  if (recent && Date.now() - recent.at < SHARE_MS) return recent.answer;
  const entry = { at: Date.now(), answer: send(url) };
  justAsked.set(url, entry);
  setTimeout(() => {
    if (justAsked.get(url) === entry) justAsked.delete(url);
  }, SHARE_MS);
  return entry.answer;
}

async function send(url: string): Promise<Answer> {
  try {
    const res = await fetch(`/api/read${url}`, { headers: { "X-STC-Read": "1" }, credentials: "same-origin", cache: "no-store" });
    if (res.ok) return { body: await res.text() };
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    return { error: body?.error || "Request failed" };
  } catch {
    return { error: "Couldn't reach the server. Check your connection and try again." };
  }
}

export default async function readAPI({ url, request }: { url: string; request?: RequestInit }): Promise<[Response | null, string | null]> {
  if (request?.method && request.method !== "GET") throw new Error("src/reads is for GET requests only - put changes in src/server");

  const endpoint = endpointOf(url);
  const before = lastForEndpoint.get(endpoint);
  const answer = ask(url);
  const turn = before ? before.then(() => answer) : answer;
  lastForEndpoint.set(endpoint, turn);
  const result = await turn;
  if (lastForEndpoint.get(endpoint) === turn) lastForEndpoint.delete(endpoint);
  return "body" in result ? [new Response(result.body, { headers: { "Content-Type": "application/json" } }), null] : [null, result.error];
}
