"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Loader2, Lock, Send, Undo2 } from "lucide-react";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import { SubmitOrgModulesAction, WithdrawOrgChangeAction } from "@/server/organization";
import { useMyOrganization } from "@/components/org/useMyOrganization";
import OrgStatusBanner from "@/components/org/OrgStatusBanner";
import OrgPlanPanel from "@/components/org/OrgPlanPanel";
import { previewShare, type OrgModuleKey } from "@/types/organization";

export default function OrgModulesPage() {
  const { data, error, loading, reload } = useMyOrganization();
  const [picked, setPicked] = useState<OrgModuleKey[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!data) return;
    const pending = (data.pendingModules?.proposed as { modules?: OrgModuleKey[] } | undefined)?.modules;
    queueMicrotask(() => setPicked(pending ?? data.organization.activeModules));
  }, [data]);

  const share = useMemo(() => (data ? previewShare(data.settings, picked) : null), [data, picked]);

  if (loading && !data) return <Loader2 className="mx-auto mt-20 size-8 animate-spin text-gray-400" aria-label="Loading" />;
  if (error || !data || !share) return <p className="text-red-600">{error}</p>;
  const { organization: org, settings, pendingModules } = data;
  const active = org.activeModules;
  const unchanged = picked.length === active.length && picked.every((k) => active.includes(k));

  const toggle = (k: OrgModuleKey) => setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  const submit = async () => {
    setSaving(true);
    const [res, err] = await SubmitOrgModulesAction(picked);
    setSaving(false);
    if (res?.success) {
      ToastSuccess("Sent to STC for approval");
      reload();
    } else ToastError(err || res?.message || "Could not send");
  };
  const withdraw = async () => {
    if (!pendingModules) return;
    const [res, err] = await WithdrawOrgChangeAction(pendingModules.id);
    if (res?.success) {
      ToastSuccess("Withdrawn");
      reload();
    } else ToastError(err || res?.message || "Could not withdraw");
  };

  // A switched-off module still shows for an organisation that already has it, so it can be kept or dropped.
  const options = settings.modules.filter((m) => m.enabled || active.includes(m.key));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pricing & share</h1>
        <p className="text-sm text-gray-600">How you pay STC: revenue share (a share of each payment) or a monthly plan (a fixed fee).</p>
      </div>
      <OrgStatusBanner org={org} />

      {!data.agreement && (org.status === "APPROVED" || org.status === "SUSPENDED") && <OrgPlanPanel onChanged={reload} />}

      {data.pricing?.model === "FLAT_PLAN" && !data.agreement ? null : data.pricing?.model === "REVENUE_SHARE" && !data.agreement ? (
        <div className="space-y-3 rounded-2xl border bg-white p-6">
          <p className="flex items-center gap-2 font-semibold text-gray-900">
            <Check className="size-5 text-emerald-600" aria-hidden="true" /> You are on revenue share - there are no modules to choose
          </p>
          {data.pricing.rates && (
            <table className="w-full max-w-xl text-sm">
              <thead className="text-left text-gray-600">
                <tr>
                  <th className="py-2 font-medium">Where the family came from</th>
                  <th className="py-2 text-right font-medium">STC&apos;s share · yours</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="py-2">Your own page or link</td>
                  <td className="py-2 text-right tabular-nums">
                    STC {Math.min(data.pricing.rates.ownNgnPercent, data.pricing.rates.ownOtherPercent)}-{Math.max(data.pricing.rates.ownNgnPercent, data.pricing.rates.ownOtherPercent)}% · you{" "}
                    {100 - Math.max(data.pricing.rates.ownNgnPercent, data.pricing.rates.ownOtherPercent)}-{100 - Math.min(data.pricing.rates.ownNgnPercent, data.pricing.rates.ownOtherPercent)}%
                  </td>
                </tr>
                <tr className="border-t">
                  <td className="py-2">Referred by STC</td>
                  <td className="py-2 text-right tabular-nums">STC {data.pricing.rates.stcReferredPercent}% · you {100 - data.pricing.rates.stcReferredPercent}%</td>
                </tr>
              </tbody>
            </table>
          )}
          <p className="text-sm text-gray-600">
            STC&apos;s share depends on the currency the family pays in and covers card, payment and currency conversion fees. It has a small minimum on each payment, and STC adds {data.pricing.vatPercent}% VAT to it. Your statement shows the exact share on every payment.
          </p>
          <p className="text-sm text-gray-600">
            Included: {settings.modules.filter((m) => org.activeModules.includes(m.key)).map((m) => m.label).join(", ")}. Own branding and priority support come with the higher monthly plans.
          </p>
        </div>
      ) : data.agreement ? (
        <div className="space-y-2 rounded-2xl border bg-white p-6">
          <p className="flex items-center gap-2 font-semibold text-gray-900">
            <Lock className="size-5 text-blue-600" aria-hidden="true" /> Your modules are set by your agreement with STC
          </p>
          <p className="text-sm text-gray-600">
            Agreement <span className="font-mono">{data.agreement.reference}</span>: STC&apos;s share is {data.agreement.stcSharePercent}% (you keep {Math.round((100 - data.agreement.stcSharePercent) * 100) / 100}%)
            {data.agreement.endsAt ? ` until ${new Date(data.agreement.endsAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}` : ""}.
          </p>
          <p className="text-sm text-gray-600">
            Included: {data.agreement.modules.length ? settings.modules.filter((m) => data.agreement!.modules.includes(m.key)).map((m) => m.label).join(", ") : "the base package only"}.
          </p>
          <p className="text-sm text-gray-600">To change your modules or terms, contact STC. You can see the full agreement on your dashboard.</p>
        </div>
      ) : (
        <>
      {pendingModules && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <span>A change is waiting for STC: share {org.stcSharePercent}% → {String((pendingModules.proposed as { stcSharePercent?: number }).stcSharePercent)}%. Sending again replaces it.</span>
          <button type="button" onClick={withdraw} className="inline-flex items-center gap-1 font-medium hover:underline whitespace-nowrap">
            <Undo2 className="size-4" aria-hidden="true" /> Withdraw
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="rounded-2xl border bg-white p-5">
            <p className="font-semibold">Base package · {settings.basePercent}% · always included</p>
            <ul className="mt-2 grid gap-1 text-sm text-gray-600 sm:grid-cols-2">
              {settings.baseIncludes.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" /> {b}
                </li>
              ))}
            </ul>
          </div>
          {options.map((m) => {
            const on = picked.includes(m.key);
            return (
              <label key={m.key} className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl border bg-white p-4 transition-colors ${on ? "border-blue-600 ring-1 ring-blue-600" : "hover:border-gray-300"}`}>
                <input type="checkbox" checked={on} onChange={() => toggle(m.key)} className="mt-1 size-4 accent-blue-600" />
                <span className="flex-1">
                  <span className="flex items-center justify-between gap-3 font-medium">
                    <span>
                      {m.label}
                      {active.includes(m.key) && <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700 whitespace-nowrap shrink-0">You have this</span>}
                      {!m.enabled && <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 whitespace-nowrap shrink-0">No longer offered</span>}
                    </span>
                    <span className="text-sm tabular-nums text-gray-500">+{m.percent}%</span>
                  </span>
                  <span className="block text-sm text-gray-600">{m.description}</span>
                </span>
              </label>
            );
          })}
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-4 space-y-4 rounded-2xl border bg-white p-5" aria-live="polite">
            <h2 className="font-semibold">Your share</h2>
            <div className="flex items-center gap-3">
              <div className="flex-1 rounded-xl bg-gray-50 p-3 text-center">
                <p className="text-xs text-gray-500">Now</p>
                <p className="text-2xl font-bold tabular-nums">{100 - org.stcSharePercent}%</p>
              </div>
              <ArrowRight className="size-5 text-gray-400" aria-hidden="true" />
              <div className="flex-1 rounded-xl bg-blue-600 p-3 text-center text-white">
                <p className="text-xs text-white/75">With these modules</p>
                <p className="text-2xl font-bold tabular-nums">{share.orgSharePercent}%</p>
              </div>
            </div>
            <table className="w-full text-sm">
              <tbody>
                {share.lines.map((l) => (
                  <tr key={l.key} className="border-b last:border-0">
                    <td className="py-1.5">{l.label}</td>
                    <td className="py-1.5 text-right tabular-nums">{l.percent}%</td>
                  </tr>
                ))}
                <tr className="font-semibold">
                  <td className="pt-2">STC&apos;s share{share.capped ? ` (capped at ${settings.capPercent}%)` : ""}</td>
                  <td className="pt-2 text-right tabular-nums">{share.stcSharePercent}%</td>
                </tr>
              </tbody>
            </table>
            <button
              type="button"
              onClick={submit}
              disabled={saving || unchanged}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
            >
              {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
              Send for approval
            </button>
            <p className="text-xs text-gray-500">STC recalculates the share with its current prices when it approves.</p>
          </div>
        </aside>
      </div>
        </>
      )}
    </div>
  );
}
