import MetaPixel from "@/components/meta-pixel";
import CookieConsentBanner from "@/components/cookie-consent-banner";
import { GetPublicOrgPageAction } from "@/server/organization";

// Meta Pixel only on STC's own ad landing pages (/go/<slug>), not the rest of the site - and not on an organisation's
// storefront, which shares /go/<slug> but whose visitors are the organisation's, not STC's ad audience. The pixel loads
// only after the visitor accepts marketing cookies in the banner.
export default async function CampaignLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [org] = await GetPublicOrgPageAction(slug);
  return (
    <>
      {!org?.data && (
        <>
          <MetaPixel />
          <CookieConsentBanner />
        </>
      )}
      {children}
    </>
  );
}
