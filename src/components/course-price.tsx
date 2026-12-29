"use client";

import { useEffect, useState } from "react";
import { LocalFirstPrice, loadRates } from "@/components/local-price-note";
import { getRememberedResidence, guessVisitorCountry } from "@/lib/display-currency";
import { resolveCoursePrice, type CoursePriced } from "@/lib/course-price";
import { formatMoney } from "@/lib/money";

// Where this family lives: `known` (their student record) when we have it, otherwise the country they picked on this device,
// otherwise where their connection is. undefined while it is being worked out, null when nobody can tell.
export function useBuyerCountry(known?: string | null): string | null | undefined {
  const [guess, setGuess] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    if (known) return;
    let live = true;
    const remembered = getRememberedResidence();
    void (remembered ? Promise.resolve(remembered) : loadRates().then((d) => d?.viewerCountry || guessVisitorCountry() || null)).then((c) => {
      if (live) setGuess(c);
    });
    return () => {
      live = false;
    };
  }, [known]);
  return known || guess;
}

interface CoursePriceProps {
  course: CoursePriced;
  // From useBuyerCountry (undefined = not settled yet) or the student's own record.
  country: string | null | undefined;
  explain?: boolean;
}

// What this family pays for a course. A course with its own price for their country shows exactly that price; the
// "≈ converted" figure is only for a course that has no price of its own there.
export function CoursePrice({ course, country, explain }: CoursePriceProps) {
  // No figure until the country is settled, so the wrong currency never flashes past.
  if (country === undefined) return <span className="inline-block h-[1em] w-20 animate-pulse rounded bg-gray-200 align-middle motion-reduce:animate-none" aria-label="Loading price" role="status" />;
  const { amount, currency, countrySpecific } = resolveCoursePrice(course, country);
  if (countrySpecific) return <>{amount > 0 ? formatMoney(amount, currency) : "Free"}</>;
  return (
    <LocalFirstPrice amount={amount} currency={currency} country={country} countryGuessed explain={explain}>
      {amount > 0 ? formatMoney(amount, currency) : "Free"}
    </LocalFirstPrice>
  );
}
