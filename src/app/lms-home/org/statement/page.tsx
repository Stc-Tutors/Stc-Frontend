"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { GetOrgStatementAction } from "@/reads/organization";
import type { OrgStatement } from "@/types/organization";

const thisMonth = () => new Date().toISOString().slice(0, 7);
const money = (currency: string, n: number) => {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n);
  } catch {
    return `${currency} ${n.toLocaleString()}`;
  }
};

export default function OrgStatementPage() {
  const [month, setMonth] = useState(thisMonth());
  const [data, setData] = useState<OrgStatement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(async () => {
      setLoading(true);
      const [res, err] = await GetOrgStatementAction(month);
      if (cancelled) return;
      setData(res?.data ?? null);
      setError(res?.data ? null : err || res?.message || "Could not load the statement");
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [month]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Monthly statement</h1>
          <p className="text-sm text-gray-600">Payments from families linked to you. Each payment is split at the share that applied on the day it was paid{data?.pricing?.model === "REVENUE_SHARE" ? ", with VAT on STC's share kept back" : ""}. STC pays your share outside the platform.</p>
        </div>
        <label className="text-sm">
          <span className="mr-2 text-gray-600">Month</span>
          <input type="month" value={month} max={thisMonth()} onChange={(e) => e.target.value && setMonth(e.target.value)} className="rounded-md border px-2 py-1.5" />
        </label>
      </div>

      {loading ? (
        <Loader2 className="mx-auto mt-10 size-8 animate-spin text-gray-400" aria-label="Loading" />
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : !data || data.totals.length === 0 ? (
        <p className="rounded-2xl border bg-white p-8 text-center text-gray-500">No payments from your families in this month.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">Currency</th>
                <th className="px-4 py-3 text-right font-medium">Payments</th>
                <th className="px-4 py-3 text-right font-medium">Paid by families</th>
                <th className="px-4 py-3 text-right font-medium">STC&apos;s share</th>
                <th className="px-4 py-3 text-right font-medium">VAT</th>
                <th className="px-4 py-3 text-right font-medium">Your share</th>
              </tr>
            </thead>
            <tbody>
              {data.totals.map((t) => (
                <tr key={t.currency} className="border-t">
                  <td className="px-4 py-3 font-medium">{t.currency}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {t.payments}
                    {t.stcReferredPayments > 0 && <span className="block text-xs text-gray-500 whitespace-nowrap">{t.stcReferredPayments} from STC-referred families</span>}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{money(t.currency, t.gross)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{money(t.currency, t.stcShare)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{money(t.currency, t.vat ?? 0)}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums text-emerald-700">{money(t.currency, t.orgShare)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && data?.payments && data.payments.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-semibold text-gray-900">Every payment</h2>
          <div className="overflow-x-auto rounded-2xl border bg-white">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-gray-50 text-left text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Family</th>
                  <th className="px-4 py-3 font-medium">For</th>
                  <th className="px-4 py-3 text-right font-medium">Paid</th>
                  <th className="px-4 py-3 text-right font-medium">STC&apos;s share</th>
                  <th className="px-4 py-3 text-right font-medium">VAT</th>
                  <th className="px-4 py-3 text-right font-medium">Your share</th>
                </tr>
              </thead>
              <tbody>
                {data.payments.map((p) => (
                  <tr key={p.id} className="border-t align-top">
                    <td className="whitespace-nowrap px-4 py-3 text-gray-600">{new Date(p.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      {p.family}
                      {p.familySource === "STC" && <span className="ml-2 rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-700 whitespace-nowrap shrink-0">Referred by STC</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.description}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{money(p.currency, p.amount)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{money(p.currency, p.stcShare)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{money(p.currency, p.vat)}</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-emerald-700">{money(p.currency, p.orgShare)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
