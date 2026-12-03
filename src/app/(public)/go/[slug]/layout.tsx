import MetaPixel from "@/components/meta-pixel";
import { GetPublicOrgPageAction } from "@/server/organization";

// Meta Pixel only on STC's own ad landing pages (/go/<slug>), not the rest of the site - and not on an organisation's
// storefront, which shares /go/<slug> but whose visitors are the organisation's, not STC's ad audience.
export default async function CampaignLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [org] = await GetPublicOrgPageAction(slug);
  return (
    <>
      {!org?.data && <MetaPixel />}
      {children}
    </>
  );
}
