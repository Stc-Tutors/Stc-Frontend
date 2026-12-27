"use client";

import { useEffect, useState } from "react";
import { Check, Minus } from "lucide-react";
import { CountrySelect, matchPlatformCountry } from "@/components/ui/country-select";
import { guessVisitorCountry, rememberResidence } from "@/lib/display-currency";
import { GetOrgPlanCatalogueAction } from "@/reads/organization";
import type { OrgPlanBilling, OrgPlanCatalogue, OrgPlanOption } from "@/types/organization";

const money = (currency: string, n: number) => {
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  } catch {
    return `${currency} ${n.toLocaleString()}`;
  }
};
const lim = (n: number | null) => (n === null ? "Unlimited" : `Up to ${n.toLocaleString()}`);

// The monthly plans side by side, priced from STC's live catalogue (Super Admins set the prices), with a monthly / annual
// switch and the visitor's country choosing the currency.
export default function PlanComparison({ initial }: { initial: OrgPlanCatalogue | null }) {
  const [cat, setCat] = useState(initial);
  const [billing, setBilling] = useState<OrgPlanBilling>("MONTHLY");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(false);

  // Open in the visitor's own currency: the country they chose before, else their browser's region.
  useEffect(() => {
    let live = true;
    void matchPlatformCountry(guessVisitorCountry()).then((c) => {
      if (live && c) void choose(c, false);
    });
    return () => {
      live = false;
    };
  }, []);

  if (!cat) return <p className="text-slate-600">Plan prices are not available right now - please try again shortly.</p>;

  async function choose(name: string, remember = true) {
    setCountry(name);
    if (remember) rememberResidence(name);
    setLoading(true);
    const [res] = await GetOrgPlanCatalogueAction(name);
    setLoading(false);
    if (res?.data) setCat(res.data);
  }

  const price = (p: OrgPlanOption) => {
    const n = billing === "ANNUAL" ? p.annual : p.monthly;
    if (n !== null) return { main: money(cat.currency, n), sub: billing === "ANNUAL" ? `a year (${money(cat.currency, n / 12)} a month)` : "a month" };
    if (p.fromPrice !== null) return { main: `From ${money(cat.currency, billing === "ANNUAL" ? p.fromPrice * cat.annualMonths : p.fromPrice)}`, sub: "agreed with STC" };
    return { main: "Ask STC", sub: "" };
  };

  const rows: { label: string; value: (p: OrgPlanOption) => React.ReactNode }[] = [
    { label: "Active students", value: (p) => lim(p.limits.students) },
    { label: "Tutors", value: (p) => lim(p.limits.tutors) },
    { label: "Courses", value: (p) => lim(p.limits.courses) },
    { label: "Admin accounts", value: (p) => (p.limits.admins === null ? "Unlimited" : String(p.limits.admins)) },
    { label: "Heads of department", value: (p) => yes(p.headsOfDepartment) },
    { label: "Your own branding", value: (p) => yes(p.ownBranding) },
    { label: "Priority support", value: (p) => yes(p.prioritySupport) },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div role="radiogroup" aria-label="Billing" className="inline-flex rounded-full border border-slate-300 bg-white p-1 text-sm">
          {(["MONTHLY", "ANNUAL"] as OrgPlanBilling[]).map((b) => (
            <button
              key={b}
              type="button"
              role="radio"
              aria-checked={billing === b}
              onClick={() => setBilling(b)}
              className={`min-h-10 whitespace-nowrap rounded-full px-4 font-medium transition-colors duration-150 ${billing === b ? "bg-stc-royal text-white" : "text-slate-700 hover:text-slate-900"}`}
            >
              {b === "MONTHLY" ? "Monthly" : <>Yearly<span className="max-[420px]:sr-only"> - pay {cat.annualMonths} months</span></>}
            </button>
          ))}
        </div>
        <div className="w-full max-w-xs space-y-1">
          <p className="text-sm text-slate-600">Prices for your country</p>
          <CountrySelect value={country} onChange={(name) => void choose(name)} />
        </div>
      </div>

      <div className={`overflow-x-auto rounded-2xl border border-slate-200 bg-white transition-opacity ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
        <table className="w-full min-w-[760px] text-sm">
          <caption className="sr-only">Monthly plans compared, prices in {cat.currency}</caption>
          <thead>
            <tr className="align-bottom">
              <th scope="col" className="w-44 p-4 text-left font-medium text-slate-500">
                Prices in {cat.currency}, before {cat.vatPercent}% VAT
              </th>
              {cat.plans.map((p) => {
                const pr = price(p);
                return (
                  <th key={p.key} scope="col" className="p-4 text-left font-normal">
                    <span className="block text-base font-semibold text-slate-900 [font-family:var(--font-org-display)]">{p.label}</span>
                    <span className="block text-xs text-slate-500">{p.bestFor}</span>
                    <span className="mt-2 block text-xl font-bold tabular-nums text-slate-900">{pr.main}</span>
                    <span className="block text-xs text-slate-500">{pr.sub}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-t border-slate-100">
                <th scope="row" className="p-4 text-left font-medium text-slate-700">
                  {r.label}
                </th>
                {cat.plans.map((p) => (
                  <td key={p.key} className="p-4 tabular-nums text-slate-700">
                    {r.value(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="grid gap-2 text-sm text-slate-600 md:grid-cols-2">
        <li>A month is {cat.periodDays} days from the day your plan starts. A yearly plan runs 12 of them for the price of {cat.annualMonths}.</li>
        {cat.overagePerStudent !== null && <li>Each active student above your plan&apos;s limit costs {money(cat.currency, cat.overagePerStudent)} for that month - or move up a plan.</li>}
        <li>An active student has at least one paid class or course in the month.</li>
        <li>Move up any time (you pay the difference for the days left); move down or back to revenue share at the end of a month.</li>
      </ul>
    </div>
  );
}

function yes(on: boolean) {
  return on ? <Check className="size-4 text-emerald-600" aria-label="Included" /> : <Minus className="size-4 text-slate-300" aria-label="Not included" />;
}
