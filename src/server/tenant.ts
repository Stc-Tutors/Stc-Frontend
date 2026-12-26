"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";

export interface TenantBranding {
  displayName?: string;
  logoUrl?: string;
  faviconUrl?: string;
  primaryColor?: string;
  supportEmail?: string;
}

export interface TenantInfo {
  name: string;
  slug: string;
  branding: TenantBranding;
}

export interface MyTenant {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  allowedOrigins: string[];
  branding: TenantBranding;
}

export async function UpdateMyTenantAction(
  data: Partial<{ allowedOrigins: string[]; branding: TenantBranding }>
): Promise<[ApiResponse<MyTenant> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/super-admin/my-tenant",
    request: {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<MyTenant>) : null;
  return [resData, error];
}
