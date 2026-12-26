"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";

type Result<T> = Promise<[ApiResponse<T> | null, string | null]>;

async function call<T>(url: string, method: "GET" | "POST" = "GET", body?: unknown): Result<T> {
  const [res, error] = await fetchAPI({
    url,
    request: {
      method,
      headers: { "Content-Type": "application/json" },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    },
  });
  const resData = res ? ((await res.json()) as ApiResponse<T>) : null;
  return [resData, error];
}

export async function AdjustHoursAction(accountId: string, minutes: number, note: string): Result<null> {
  return call(`/hours/accounts/${accountId}/adjust`, "POST", { minutes, note });
}
