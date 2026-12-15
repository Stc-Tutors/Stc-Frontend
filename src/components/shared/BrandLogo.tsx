"use client";
import Image from "next/image";
import { useTenantBranding } from "@/contexts/tenant-branding-context";
import { useOrgBranding } from "@/components/org/useOrgBranding";

// Renders, in order: the signed-in family's organisation logo (inside the LMS, while it has the Own Branding module - see
// useOrgBranding), the current tenant's logo (see tenant-branding-context.tsx), or STC's own /image/logo_black.png.
export default function BrandLogo({
  width = 120,
  height = 40,
  className,
}: {
  width?: number;
  height?: number;
  className?: string;
}) {
  const { tenant } = useTenantBranding();
  const org = useOrgBranding();
  const logoUrl = org?.logoUrl || tenant?.branding?.logoUrl;
  const alt = org?.logoUrl ? `${org.name} logo` : tenant?.branding?.displayName || tenant?.name || "STC Logo";

  if (logoUrl) {
    return (
      // Organisation/tenant-supplied logo - next/image would need each host added to next.config's allowed image domains.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={logoUrl} alt={alt} className={className} style={{ width, height, objectFit: "contain" }} />
    );
  }

  return <Image src="/image/logo_black.png" alt={alt} width={width} height={height} className={className} priority />;
}
