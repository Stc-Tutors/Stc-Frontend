import { GetPublicMarketplaceAction } from "@/reads/marketplace";
import MarketplaceTeaserView from "./MarketplaceTeaserView";

// Home page invitation to the public Marketplace (/marketplace). Shows a few real courses (no prices - those depend on the
// visitor's country and are worked out on the Marketplace page itself). Hidden entirely when nothing is on sale yet.
export default async function MarketplaceTeaser() {
  const [res] = await GetPublicMarketplaceAction();
  const data = res?.data;
  if (!data || data.courses.length === 0) return null;

  return (
    <MarketplaceTeaserView
      courseCount={data.courses.length}
      serviceCount={data.services.length}
      picks={data.courses.slice(0, 3).map((c) => ({
        id: c.id,
        title: c.title,
        serviceName: c.serviceName,
        details: [c.lessons ? `${c.lessons} lessons` : null, c.language, c.tutor?.name].filter(Boolean).join(" · "),
      }))}
    />
  );
}
