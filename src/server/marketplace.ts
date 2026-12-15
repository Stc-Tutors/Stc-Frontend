"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import type { PublicMarketplace } from "@/types/marketplace";

// Public (no sign-in). `country`: the visitor's country, so prices are the ones they would pay.
export async function GetPublicMarketplaceAction(country?: string): Promise<[ApiResponse<PublicMarketplace> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/public/marketplace${country ? `?country=${encodeURIComponent(country)}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  if (!res) return [null, error];
  try {
    return [(await res.json()) as ApiResponse<PublicMarketplace>, null];
  } catch {
    return [null, "Could not read the server response"];
  }
}
