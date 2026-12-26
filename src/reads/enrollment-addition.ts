import fetchAPI, { type ApiResponse } from "#fetch";
import type { PendingAddition } from "@/server/enrollment-addition";

export async function GetMyPendingAdditionsAction(): Promise<[ApiResponse<PendingAddition[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/enrollment-additions/mine",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  return [res ? ((await res.json()) as ApiResponse<PendingAddition[]>) : null, error];
}
