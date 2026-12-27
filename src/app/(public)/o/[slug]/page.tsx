import { cache } from "react";
import { SHARE_IMAGE } from "@/lib/share-image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GetPublicOrgPageAction } from "@/reads/organization";
import OrgStorefront from "@/components/org/OrgStorefront";

type Params = Promise<{ slug: string }>;

// An organisation's own page (stctutors.com/o/<slug>). Organisations used to share /go/<slug> with campaign pages; those links
// now redirect here (see go/[slug]/page.tsx).
const loadOrg = cache(async (slug: string) => {
  const [res] = await GetPublicOrgPageAction(slug);
  return res?.data ?? null;
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const org = await loadOrg(slug);
  if (!org) return {};
  const title = org.content.seoTitle || `${org.name} | Tutoring on STC Tutors`;
  const description = org.content.seoDescription || org.content.heroSubheading || `Learn with ${org.name} on STC Tutors.`;
  const image = org.content.heroImageUrl;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/o/${org.slug}` },
    openGraph: { title, description, type: "website", images: [image || SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [image || SHARE_IMAGE] },
  };
}

export default async function OrgPage({ params }: { params: Params }) {
  const { slug } = await params;
  const org = await loadOrg(slug);
  if (!org) notFound();
  return (
    <main className="min-h-svh">
      <OrgStorefront name={org.name} content={org.content} signupHref={`/auth/register?org=${encodeURIComponent(org.slug)}`} />
    </main>
  );
}
