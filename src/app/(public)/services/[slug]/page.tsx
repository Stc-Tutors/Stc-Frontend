"use client";

import { useEffect, useState } from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import ServicePage from "@/components/service-page";
import { GetServiceBySlugAction } from "@/reads/service-catalog";
import { ServiceCatalogStatus } from "@/types/service-catalog";
import { ServiceContent } from "@/types/content";
import { defaultServiceImages } from "@/lib/service-images";
import { type CatalogService, useSiteContentSnapshot } from "@/contexts/site-content-context";

// Catch-all for any real Service Catalog slug that doesn't have its own
// dedicated page folder under src/app/(public)/services/ - Next.js always
// prefers a matching static folder over this dynamic one, so this only
// handles services an admin has added to the catalog that nobody's built a
// custom page for yet. A slug that doesn't exist in the catalog at all is a
// real 404; one that exists but isn't Active shows "Coming Soon" instead of
// either a 404 or a half-built page.
export default function ServiceCatchAllPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const catalog = useSiteContentSnapshot().services;
  const saved = catalog?.find((s) => s.slug === slug);
  const [service, setService] = useState<CatalogService | null | undefined>(saved);

  useEffect(() => {
    GetServiceBySlugAction(slug).then(([res, error]) => {
      setService(error ? null : res?.data ?? null);
    });
  }, [slug]);

  if (service === undefined) {
    return <p className="text-center py-20 text-stc-muted">Loading...</p>;
  }

  if (service === null) {
    notFound();
  }

  if (service.status !== ServiceCatalogStatus.ACTIVE) {
    return (
      <main className="flex flex-col items-center justify-center py-24 px-6 text-center min-h-[50svh]">
        <h1 className="text-4xl font-bold text-stc-ink mb-3">{service.serviceName}</h1>
        <p className="text-2xl font-semibold text-stc-accent mb-4">Coming Soon</p>
        <p className="text-stc-muted max-w-md mb-8">
          We&apos;re still putting the finishing touches on this program. Check back soon, or explore our other
          services in the meantime.
        </p>
        <div className="flex gap-4">
          <button
            onClick={() => router.back()}
            className="bg-gray-200 text-stc-ink px-6 py-3 rounded-lg hover:bg-gray-300 transition whitespace-nowrap"
          >
            ← Back
          </button>
          <button
            onClick={() => router.push("/services")}
            className="bg-stc-royal text-white px-6 py-3 rounded-lg hover:bg-stc-royal-hover transition whitespace-nowrap"
          >
            Browse Services
          </button>
        </div>
      </main>
    );
  }

  const defaults: ServiceContent = {
    // The same picture its card has on /services.
    heroImageUrl: defaultServiceImages(catalog?.map((s) => s.slug) ?? [slug])[slug],
    heroHeading: service.serviceName,
    overview: service.description,
    keyFeatures: [],
    benefits: [],
    howItWorks: [],
    testimonials: [],
    ctaLabel: `Start ${service.serviceName} Now`,
  };

  return <ServicePage slug={slug} defaults={defaults} />;
}
