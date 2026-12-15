"use client";

import type { CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { unwrap, useCachedQuery } from "@/lib/client-cache";
import { GetMyOrgBrandingAction } from "@/server/organization";
import type { OrgBranding } from "@/types/organization";

const HEX = /^#[0-9a-fA-F]{6}$/;

// The signed-in family's / learner's / owner's organisation look inside the LMS, or null for STC's own. Only asked for inside
// /lms-home (signed in); the cache is cleared on sign-out, so one account's look never carries over to the next.
export function useOrgBranding(): OrgBranding | null {
  const inLms = (usePathname() ?? "").startsWith("/lms-home");
  const { data } = useCachedQuery("org-branding", () => unwrap(GetMyOrgBrandingAction()), { ttl: 10 * 60_000, persist: true, enabled: inLms });
  if (!inLms || !data) return null;
  return {
    ...data,
    primaryColor: data.primaryColor && HEX.test(data.primaryColor) ? data.primaryColor : undefined,
    accentColor: data.accentColor && HEX.test(data.accentColor) ? data.accentColor : undefined,
  };
}

// Active sidebar item in the organisation's colour: a light tint and a bar on the left. The text keeps its normal dark colour,
// so a light brand colour (yellow, lime) never makes it unreadable.
export function brandActiveStyle(branding: OrgBranding | null): CSSProperties | undefined {
  const c = branding?.primaryColor;
  return c ? { backgroundColor: `${c}24`, boxShadow: `inset 4px 0 0 ${c}` } : undefined;
}
