import type { OrgLandingContent } from "@/types/organization";

// Labels for every page field - used by the editor's "what changed" list.
export const CONTENT_LABELS: Record<keyof OrgLandingContent, string> = {
  heroHeading: "Headline",
  heroSubheading: "Sub-headline",
  heroImageUrl: "Hero image",
  ctaLabel: "Button text",
  aboutHeading: "About heading",
  aboutBody: "About text",
  services: "What we teach",
  features: "Why families choose us",
  testimonials: "Testimonials",
  faqs: "FAQs",
  contactEmail: "Contact email",
  contactPhone: "Contact phone",
  whatsapp: "WhatsApp",
  address: "Address",
  logoUrl: "Logo",
  primaryColor: "Brand colour",
  accentColor: "Accent colour",
  headingFont: "Heading font",
  cornerStyle: "Corner style",
  seoTitle: "Search/share title",
  seoDescription: "Search/share description",
};

const isEmpty = (v: unknown) => v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

export function changedFields(before: OrgLandingContent, after: OrgLandingContent): (keyof OrgLandingContent)[] {
  return (Object.keys(CONTENT_LABELS) as (keyof OrgLandingContent)[]).filter((k) => {
    const a = before?.[k];
    const b = after?.[k];
    if (isEmpty(a) && isEmpty(b)) return false;
    return JSON.stringify(a ?? null) !== JSON.stringify(b ?? null);
  });
}
