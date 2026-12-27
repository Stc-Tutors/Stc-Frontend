"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CalendarClock, Check, CreditCard, Loader2, Undo2 } from "lucide-react";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import { CancelScheduledOrgPlanAction, ChooseOrgPlanAction, PayOrgPlanInvoiceAction } from "@/server/organization";
import { GetMyOrgPlanAction } from "@/reads/organization";
import { VerifyPaymentAction } from "@/server/payment";
import { createCheckout } from "@/lib/checkout";
import type { OrgPlanBilling, OrgPlanInvoice, OrgPlanKey, OrgPlanOption, OrgPlanOverview } from "@/types/organization";

// Counted from the end of the due day, so an invoice is never called late on the day it is due.
const pastDue = (iso?: string) => !!iso && new Date(iso).setHours(23, 59, 59, 999) < Date.now();
const day = (iso?: string) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "");
const money = (currency: string, n: number) => {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);
  } catch {
    return `${currency} ${n.toLocaleString()}`;
  }
};
const limit = (n: number | null, what: string) => (n === null ? `Unlimited ${what}` : `Up to ${n.toLocaleString()} ${what}`);
const KIND: Record<OrgPlanInvoice["kind"], string> = { START: "Plan start", RENEWAL: "Renewal", UPGRADE: "Move up", OVERAGE: "Extra students", USAGE: "In-app classroom" };

// Monthly flat plans (stcbe org-plans.ts): choose a plan or go back to revenue share, see the subscription's end date and any
// waiting change, and pay invoices online (card, bank transfer, USSD, mobile money - whatever the checkout offers).
export default function OrgPlanPanel({ onChanged }: { onChanged?: () => void }) {
  const [data, setData] = useState<OrgPlanOverview | null>(null);
  const [billing, setBilling] = useState<OrgPlanBilling>("MONTHLY");
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [res, err] = await GetMyOrgPlanAction();
    if (res?.data) {
      setData(res.data);
      if (res.data.subscription) setBilling(res.data.subscription.billing);
    } else ToastError(err || res?.message || "Could not load your plan");
  }, []);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  const pay = async (invoice: OrgPlanInvoice) => {
    setBusy(invoice.id);
    const [res, err] = await PayOrgPlanInvoiceAction(invoice.id);
    if (!res?.data) {
      setBusy(null);
      ToastError(err || res?.message || "Could not start the payment");
      return;
    }
    const charge = res.data;
    const checkout = await createCheckout(charge, { returnTo: "/lms-home/org/modules" });
    checkout.resumeTransaction(charge.access_code, {
      onSuccess: async () => {
        const [, verifyError] = await VerifyPaymentAction(charge.reference);
        setBusy(null);
        if (verifyError) ToastError(verifyError);
        else ToastSuccess("Payment received - thank you");
        await load();
        onChanged?.();
      },
      onCancel: () => setBusy(null),
      onError: (e) => {
        setBusy(null);
        ToastError(e?.message || "The payment did not go through");
      },
    });
  };

  const choose = async (plan: OrgPlanKey | "REVENUE_SHARE") => {
    setBusy(plan);
    const [res, err] = await ChooseOrgPlanAction(plan, billing);
    setBusy(null);
    if (!res?.data) {
      ToastError(err || res?.message || "Could not save your choice");
      return;
    }
    setData(res.data);
    onChanged?.();
    if (res.data.invoiceToPay) {
      ToastSuccess("Invoice ready - pay it to start");
      await pay(res.data.invoiceToPay);
    } else ToastSuccess("Saved");
  };

  const cancelChange = async () => {
    setBusy("cancel");
    const [res, err] = await CancelScheduledOrgPlanAction();
    setBusy(null);
    if (res?.data) {
      setData(res.data);
      ToastSuccess("Change cancelled");
    } else ToastError(err || res?.message || "Could not cancel");
  };

  if (!data) return <Loader2 className="mx-auto my-6 size-6 animate-spin text-gray-400" aria-label="Loading plans" />;
  const { catalogue: cat, subscription: sub } = data;
  const current = sub ? cat.plans.find((p) => p.key === sub.plan) : null;
  const unpaid = data.invoices.filter((i) => i.status === "PENDING");

  const actionFor = (p: OrgPlanOption): { label: string; disabled: boolean } => {
    const price = billing === "ANNUAL" ? p.annual : p.monthly;
    if (!p.selfServe || price === null) return { label: p.key === "ENTERPRISE" ? "Contact STC" : `No ${cat.currency} price yet`, disabled: true };
    if (!sub) return { label: `Choose ${p.label}`, disabled: false };
    if (sub.plan === p.key && sub.billing === billing) return { label: sub.scheduledChange ? "Keep this plan" : "Your plan", disabled: !sub.scheduledChange };
    if (billing === sub.billing && price > sub.periodPrice) return { label: `Move up now`, disabled: false };
    return { label: `Switch on ${day(sub.periodEnd)}`, disabled: false };
  };

  return (
    <div className="space-y-6">
      {sub && current && (
        <div className="grid gap-4 rounded-2xl border bg-white p-6 md:grid-cols-3">
          <div className="md:col-span-2">
            <p className="text-sm text-gray-500">Your plan</p>
            <p className="text-2xl font-bold text-gray-900">
              {current.label} <span className="text-base font-normal text-gray-500">· {sub.billing === "ANNUAL" ? "annual" : "monthly"}</span>
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-gray-700">
              <CalendarClock className="size-4 text-gray-500" aria-hidden="true" /> Runs until <strong>{day(sub.periodEnd)}</strong>, then renews ({money(sub.currency, sub.periodPrice)} + VAT)
            </p>
            {sub.scheduledChange && (
              <p className="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-900">
                On {day(sub.periodEnd)} you move to{" "}
                {sub.scheduledChange.to === "REVENUE_SHARE" ? "revenue share" : `${cat.plans.find((p) => p.key === sub.scheduledChange!.to)?.label ?? sub.scheduledChange.to}${sub.scheduledChange.billing ? ` (${sub.scheduledChange.billing.toLowerCase()})` : ""}`}.
                <button type="button" onClick={cancelChange} disabled={!!busy} className="inline-flex items-center gap-1 font-medium underline whitespace-nowrap">
                  <Undo2 className="size-3.5" aria-hidden="true" /> Cancel the change
                </button>
              </p>
            )}
          </div>
          {data.usage && (
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Active students this period</dt>
                <dd className="tabular-nums">
                  {data.usage.activeStudents}
                  {current.limits.students !== null ? ` / ${current.limits.students}` : ""}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Tutors</dt>
                <dd className="tabular-nums">
                  {data.usage.tutors}
                  {current.limits.tutors !== null ? ` / ${current.limits.tutors}` : ""}
                </dd>
              </div>
              {cat.overagePerStudent !== null && current.limits.students !== null && (
                <p className="pt-1 text-xs text-gray-500">Each active student over the limit costs {money(cat.currency, cat.overagePerStudent)} for the period.</p>
              )}
            </dl>
          )}
        </div>
      )}

      {unpaid.length > 0 && (
        <div className="space-y-2 rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <p className="font-semibold text-amber-900">To pay</p>
          {unpaid.map((i) => (
            <div key={i.id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <span>
                {KIND[i.kind]} · <span className="font-mono">{i.number}</span> · <strong>{money(i.currency, i.total)}</strong> (incl. {money(i.currency, i.vat)} VAT) · due {day(i.dueAt)}
                {pastDue(i.dueAt) && (
                  <span className="ml-2 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                    <AlertCircle className="size-3.5" aria-hidden="true" />
                    Past due
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={() => pay(i)}
                disabled={!!busy}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white disabled:opacity-60 whitespace-nowrap"
              >
                {busy === i.id ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <CreditCard className="size-4" aria-hidden="true" />} Pay now
              </button>
            </div>
          ))}
          <p className="text-xs text-amber-900/80">Pay by card, bank transfer, USSD or mobile money - whatever the checkout offers in {cat.currency}. To pay another way, contact STC and we will record it.</p>
        </div>
      )}

      <div className="space-y-4 rounded-2xl border bg-white p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Monthly plans</h2>
            <p className="text-sm text-gray-600">
              A fixed fee every {cat.periodDays} days and no share of what your own families pay (payment fees are passed on at cost; families STC refers still carry STC&apos;s share). Prices in {cat.currency}, plus {cat.vatPercent}% VAT.
            </p>
          </div>
          <div role="radiogroup" aria-label="Billing" className="inline-flex rounded-lg border p-1 text-sm">
            {(["MONTHLY", "ANNUAL"] as OrgPlanBilling[]).map((b) => (
              <button
                key={b}
                type="button"
                role="radio"
                aria-checked={billing === b}
                onClick={() => setBilling(b)}
                className={`min-h-9 rounded-md px-3 ${billing === b ? "bg-blue-600 text-white" : "text-gray-700"}`}
              >
                {b === "MONTHLY" ? "Monthly" : `Annual (pay ${cat.annualMonths} months)`}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cat.plans.map((p) => {
            const price = billing === "ANNUAL" ? p.annual : p.monthly;
            const act = actionFor(p);
            const mine = sub?.plan === p.key;
            return (
              <div key={p.key} className={`flex flex-col rounded-xl border p-4 ${mine ? "border-blue-600 ring-1 ring-blue-600" : ""}`}>
                <p className="font-semibold text-gray-900">{p.label}</p>
                <p className="text-xs text-gray-500">{p.bestFor}</p>
                <p className="mt-2 text-xl font-bold tabular-nums text-gray-900">
                  {price !== null ? money(cat.currency, price) : p.fromPrice !== null ? `From ${money(cat.currency, p.fromPrice)}` : "-"}
                  <span className="text-sm font-normal text-gray-500">{price !== null ? (billing === "ANNUAL" ? " / year" : " / month") : p.fromPrice !== null ? " / month" : ""}</span>
                </p>
                <ul className="mt-2 flex-1 space-y-1 text-sm text-gray-600">
                  <li>{limit(p.limits.students, "active students")}</li>
                  <li>{limit(p.limits.tutors, "tutors")}</li>
                  <li>{limit(p.limits.courses, "courses")}</li>
                  <li>{p.limits.admins === null ? "Unlimited admins" : `${p.limits.admins} admin${p.limits.admins === 1 ? "" : "s"}`}{p.headsOfDepartment ? ", with heads of department" : ""}</li>
                  {p.ownBranding && (
                    <li className="flex items-center gap-1">
                      <Check className="size-3.5 text-emerald-600" aria-hidden="true" /> Your own branding
                    </li>
                  )}
                  {p.prioritySupport && (
                    <li className="flex items-center gap-1">
                      <Check className="size-3.5 text-emerald-600" aria-hidden="true" /> Priority support
                    </li>
                  )}
                </ul>
                <button
                  type="button"
                  onClick={() => choose(p.key)}
                  disabled={act.disabled || !!busy}
                  className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-blue-600 px-3 text-sm font-medium text-blue-600 hover:bg-blue-600/5 disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-400 whitespace-nowrap"
                >
                  {busy === p.key && <Loader2 className="size-4 animate-spin" aria-hidden="true" />} {act.label}
                </button>
              </div>
            );
          })}
        </div>
        {data.pricingModel !== "REVENUE_SHARE" && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm">
            <p className="text-gray-600">Prefer no fixed fee? On revenue share STC keeps a share of each payment instead.</p>
            <button
              type="button"
              onClick={() => choose("REVENUE_SHARE")}
              disabled={!!busy || sub?.scheduledChange?.to === "REVENUE_SHARE"}
              className="inline-flex min-h-10 items-center rounded-lg border px-3 font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-50 whitespace-nowrap"
            >
              {sub ? `Move to revenue share on ${day(sub.periodEnd)}` : "Move to revenue share"}
            </button>
          </div>
        )}
      </div>

      {data.invoices.some((i) => i.status !== "PENDING") && (
        <div className="overflow-x-auto rounded-2xl border bg-white">
          <table className="w-full text-sm">
            <caption className="px-4 pt-4 text-left font-semibold text-gray-900">Invoices</caption>
            <thead className="text-left text-gray-600">
              <tr>
                <th className="px-4 py-2 font-medium">Invoice</th>
                <th className="px-4 py-2 font-medium">For</th>
                <th className="px-4 py-2 text-right font-medium">Total</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.invoices
                .filter((i) => i.status !== "PENDING")
                .map((i) => (
                  <tr key={i.id} className="border-t">
                    <td className="px-4 py-2 font-mono">{i.number}</td>
                    <td className="px-4 py-2 text-gray-600">{i.lines.map((l) => l.label).join("; ")}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{money(i.currency, i.total)}</td>
                    <td className="px-4 py-2">{i.status === "PAID" ? `Paid ${day(i.paidAt)}` : `Cancelled${i.voidReason ? `: ${i.voidReason}` : ""}`}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
