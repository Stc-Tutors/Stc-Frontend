import fetchAPI, { type ApiResponse } from "#fetch";
import type { TenantInfo, MyTenant } from "@/server/tenant";

// Public, unauthenticated - resolves which white-label company this request
// is for from the Origin header (see stcbe's tenant-origin.middleware.ts),
// so a second company's own deployment of this app gets its own name/logo/
// colors instead of STC's, with zero config beyond registering their origin
// on their Tenant record.
export async function GetTenantAction(): Promise<[ApiResponse<TenantInfo> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/public/tenant",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TenantInfo>) : null;
  return [resData, error];
}

// A tenant's own SUPER_ADMIN managing their own tenancy - always resolved
// server-side from the caller's own tenantId, never any other tenant's. See
// stcbe's SuperAdminService.getMyTenant/updateMyTenant.
export async function GetMyTenantAction(): Promise<[ApiResponse<MyTenant> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/super-admin/my-tenant",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<MyTenant>) : null;
  return [resData, error];
}
