// A course can have its own price per country, set by an admin (£20 for the UK beside a naira default). This is the same rule
// checkout and the public Marketplace use (stcbe: core/utils/course-price.ts + country-name.ts) - keep the two in step, or a
// family is shown one price and charged another.

export interface CoursePriced {
  price: number;
  currency: string;
  countryPrices?: { country: string; currency: string; amount: number }[];
}

export interface ResolvedCoursePrice {
  amount: number;
  currency: string;
  // The course has its own price for that country, so there is nothing to convert.
  countrySpecific: boolean;
}

// The same country is spelled differently across the platform ("UK" / "United Kingdom").
const COUNTRY_ALIASES: Record<string, string> = {
  uk: "united kingdom", "great britain": "united kingdom", england: "united kingdom", gb: "united kingdom",
  usa: "united states", us: "united states", "united states of america": "united states", america: "united states",
  uae: "united arab emirates",
  "cote d'ivoire": "ivory coast", "côte d'ivoire": "ivory coast",
  "republic of ireland": "ireland",
  "south korea": "korea", "republic of korea": "korea",
  "dr congo": "democratic republic of the congo", drc: "democratic republic of the congo",
  "the gambia": "gambia",
  "the netherlands": "netherlands", holland: "netherlands",
  swaziland: "eswatini",
  ng: "nigeria", ind: "india", indo: "indonesia", pak: "pakistan",
};
const norm = (value: string) => {
  const key = value.trim().toLowerCase().replace(/\s+/g, " ");
  return COUNTRY_ALIASES[key] ?? key;
};

export function resolveCoursePrice(course: CoursePriced, country?: string | null): ResolvedCoursePrice {
  const match = country?.trim() ? course.countryPrices?.find((p) => norm(p.country) === norm(country)) : undefined;
  if (match) return { amount: Number(match.amount) || 0, currency: match.currency, countrySpecific: true };
  return { amount: Number(course.price) || 0, currency: course.currency || "NGN", countrySpecific: false };
}

// The course with `price`/`currency` replaced by what a family in `country` pays - for screens that add prices up.
export function withCountryPrice<T extends CoursePriced>(course: T, country?: string | null): T {
  const { amount, currency, countrySpecific } = resolveCoursePrice(course, country);
  return countrySpecific ? { ...course, price: amount, currency } : course;
}
