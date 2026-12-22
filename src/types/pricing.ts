// Mirrors stcbe's POST /pricing/quote contract (src/api/pricing/dtos/pricing.dto.ts
// and src/api/pricing/pricing.service.ts's PricingQuote). Public/logged-in
// endpoint used to get a live, server-authoritative price before checkout -
// the client never trusts a locally-computed number for the actual charge.

export interface QuotePricingPayload {
  serviceType: string;
  curriculum?: string;
  subject?: string;
  courseId?: string;
  gradeLevel?: string;
  // The generalized dimension - a specific CurriculumNode, for pricing an
  // arbitrary depth of a service's flow tree - see stcbe's
  // IServicePricing.taxonomyNodeId.
  taxonomyNodeId?: string;
  // Overrides IP-detected country.
  country?: string;
  // Where the family lives - picks the currency and any country-specific price, the same way the
  // real charge does (stcbe prices an enrolment with residenceCountry = countryOfResidence).
  residenceCountry?: string;
  // Overrides the currency implied by the resolved country.
  currency?: string;
  // The cohort this quote is for, if one's already fixed (e.g. a campaign
  // landing page locked to one cohort) - see stcbe's
  // IServicePricing.classGroupId.
  classGroupId?: string;
}

export interface PricingQuote {
  amount: number;
  currency: string;
  ratePerHour?: number;
  flatRate?: number;
  serviceType: string;
  curriculum?: string;
  gradeLevel?: string;
  country?: string;
  gateway: string;
  channels: string[];
  // True when the requested/resolved currency had no price configured and
  // the backend fell back to a different currency's price row.
  currencyFallback: boolean;
}
