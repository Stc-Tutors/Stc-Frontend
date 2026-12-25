import type { PublicRevenueShare, RevenueShareRates } from "@/types/organization";

// The "Teach on STC Tutors" proposal's numbers, shown only if the live rates can't be loaded.
export const FALLBACK_RATES: RevenueShareRates = { ownNgnPercent: 15, ownOtherPercent: 18, stcReferredPercent: 30, minimumFeeNgn: 300 };

// What an organisation keeps, as words: "82-85%" from its own families, "70%" from STC-referred ones.
export function keepWords(r: RevenueShareRates) {
  const lo = 100 - Math.max(r.ownNgnPercent, r.ownOtherPercent);
  const hi = 100 - Math.min(r.ownNgnPercent, r.ownOtherPercent);
  return { own: lo === hi ? `${lo}%` : `${lo}-${hi}%`, ownLow: lo, ownHigh: hi, referred: `${100 - r.stcReferredPercent}%` };
}

export const ratesFrom = (data: PublicRevenueShare | null | undefined): { rates: RevenueShareRates; vat: number; next: PublicRevenueShare["next"] } => ({
  rates: data?.current ?? FALLBACK_RATES,
  vat: data?.vatPercent ?? 7.5,
  next: data?.next ?? null,
});
