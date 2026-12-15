"use client";

import { useOrgBranding } from "./useOrgBranding";

// A thin band in the organisation's colours across the top of the LMS, for its families, learners and owner. Nothing otherwise.
export default function OrgBrandStrip() {
  const branding = useOrgBranding();
  const main = branding?.primaryColor;
  const accent = branding?.accentColor;
  if (!main && !accent) return null;
  return (
    <div
      className="h-1.5 w-full shrink-0"
      style={{ background: main && accent ? `linear-gradient(90deg, ${main} 0 70%, ${accent} 70% 100%)` : (main ?? accent) }}
      aria-hidden="true"
    />
  );
}
