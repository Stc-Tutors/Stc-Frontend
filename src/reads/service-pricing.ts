import fetchAPI, { type ApiResponse } from "#fetch";
import { ServicePricing } from "@/types/service-pricing";

// Public/active-only - used by enrollment cost calculation.
export async function GetServicePricingAction(): Promise<[ApiResponse<ServicePricing[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/public/service-pricing",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ServicePricing[]>) : null;
  return [resData, error];
}

// ADMIN (with MANAGE_PRICING permission)/SUPER_ADMIN - includes inactive rows,
// used by the Service Pricing management page.
export async function GetAdminServicePricingAction(): Promise<[ApiResponse<ServicePricing[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/admin/service-pricing",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ServicePricing[]>) : null;
  return [resData, error];
}
