"use client";

import { useEffect, useState } from "react";
import { SearchableCombobox } from "@/components/ui/searchable-combobox";
import { GetTaxonomyOptionsAction } from "@/server/taxonomy-option";
import { TaxonomyOptionKind, type ITaxonomyOption } from "@/types/service-catalog";

// The platform's one country list: Taxonomy > Country, managed by STC (admin Taxonomy Options). Registration, profiles,
// prices per country, currency assignment and reports all store and match these values, so every country picker uses it
// rather than a world list - a country picked here always lines up with the rest of the platform.

let cache: Promise<ITaxonomyOption[]> | null = null;
export function loadPlatformCountries(): Promise<ITaxonomyOption[]> {
  if (!cache) {
    cache = GetTaxonomyOptionsAction(TaxonomyOptionKind.COUNTRY).then(([res]) => {
      if (!res?.data) cache = null; // try again next time rather than remembering a failure
      return res?.data ?? [];
    });
  }
  return cache;
}

export function usePlatformCountries(): ITaxonomyOption[] | null {
  const [list, setList] = useState<ITaxonomyOption[] | null>(null);
  useEffect(() => {
    let live = true;
    loadPlatformCountries().then((l) => live && setList(l));
    return () => {
      live = false;
    };
  }, []);
  return list;
}

interface CountrySelectProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function CountrySelect({ value, onChange, placeholder }: CountrySelectProps) {
  const list = usePlatformCountries();
  const options = (list ?? []).map((c) => ({ value: c.value, label: c.label }));
  // A value saved before the list was enforced stays visible (flagged) instead of the field looking empty.
  if (value && list && !options.some((o) => o.value === value)) options.unshift({ value, label: `${value} (not on STC's list - choose again)` });
  return <SearchableCombobox options={options} value={value ?? ""} onChange={onChange} placeholder={list === null ? "Loading countries..." : placeholder ?? "Select country"} />;
}

const fold = (v: string) => v.trim().toLowerCase().replace(/\s+/g, " ");
const ALIASES: Record<string, string> = { "united kingdom": "uk", "united states": "usa", "united arab emirates": "uae" };

// The platform list's value for a country name/spelling (e.g. a browser-region guess), or undefined when it isn't listed.
export async function matchPlatformCountry(name: string | undefined | null): Promise<string | undefined> {
  if (!name) return undefined;
  const key = fold(name);
  const list = await loadPlatformCountries();
  const hit = list.find((c) => [fold(c.value), fold(c.label)].some((v) => v === key || v === ALIASES[key] || ALIASES[v] === key));
  return hit?.value;
}
