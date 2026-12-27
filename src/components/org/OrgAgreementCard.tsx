"use client";

import { useCallback, useEffect, useState } from "react";
import { FileSignature, FileText, Loader2 } from "lucide-react";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import { RespondToOrgAgreementAction } from "@/server/organization";
import { GetMyOrgAgreementsAction } from "@/reads/organization";
import type { OrgAgreement, OrgModuleOption } from "@/types/organization";

const day = (iso?: string) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "");

// The organisation's custom agreements with STC: one waiting for an answer (accept / decline), the one in force, and one
// accepted that starts later. Nothing shows for an organisation on standard pricing.
export default function OrgAgreementCard({ inForceId, modules, onChanged }: { inForceId?: string; modules: OrgModuleOption[]; onChanged: () => void }) {
  const [agreements, setAgreements] = useState<OrgAgreement[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [declining, setDeclining] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    const [res] = await GetMyOrgAgreementsAction();
    setAgreements(res?.data ?? []);
  }, []);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  const label = (k: string) => modules.find((m) => m.key === k)?.label ?? k;
  const shown = agreements.filter((a) => a.status === "AWAITING_ACCEPTANCE" || a.status === "ACCEPTED");
  if (shown.length === 0) return null;

  const respond = async (id: string, accept: boolean) => {
    if (!accept && !note.trim()) return ToastError("Please tell STC why you are declining");
    setBusy(id);
    const [res, err] = await RespondToOrgAgreementAction(id, accept, accept ? undefined : note.trim());
    setBusy(null);
    if (res?.success) {
      ToastSuccess(accept ? "Agreement accepted" : "Agreement declined");
      setDeclining(null);
      setNote("");
      await load();
      onChanged();
    } else ToastError(err || res?.message || "Could not send your answer");
  };

  return (
    <section className="space-y-4">
      {shown.map((a) => {
        const waiting = a.status === "AWAITING_ACCEPTANCE";
        const inForce = a.id === inForceId;
        return (
          <div key={a.id} className={`space-y-3 rounded-2xl border p-5 ${waiting ? "border-amber-300 bg-amber-50" : "bg-white"}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-semibold text-gray-900">
                <FileSignature className="size-5 text-blue-600" aria-hidden="true" />
                {waiting ? "An agreement from STC is waiting for you" : inForce ? "Your agreement with STC" : `Agreement starting ${day(a.startsAt)}`}
              </h2>
              <span className="text-sm text-gray-500">Ref. <span className="font-mono">{a.reference}</span></span>
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-gray-500">You keep</dt>
                <dd className="text-2xl font-bold tabular-nums text-gray-900">{Math.round((100 - a.stcSharePercent) * 100) / 100}%</dd>
                <dd className="text-gray-600">STC&apos;s share: {a.stcSharePercent}% of each payment</dd>
              </div>
              <div>
                <dt className="text-gray-500">Dates</dt>
                <dd className="text-gray-900">
                  From {day(a.startsAt)}
                  <br />
                  {a.endsAt ? `Until ${day(a.endsAt)}` : "No end date"}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Modules included</dt>
                <dd className="text-gray-900">{a.modules.length ? a.modules.map(label).join(", ") : "Base package only"}</dd>
              </div>
            </dl>
            {a.summary && <p className="whitespace-pre-line text-sm text-gray-700">{a.summary}</p>}
            {a.document && (
              <a href={a.document.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline">
                <FileText className="size-4" aria-hidden="true" /> Read the signed agreement (PDF)
              </a>
            )}
            {waiting ? (
              <div className="space-y-3 border-t border-amber-200 pt-3">
                <p className="text-sm text-amber-900">
                  Accepting replaces your module prices with these terms from the start date, and your modules are then fixed by the agreement. If it has an end date, standard pricing comes back after it.
                </p>
                {declining === a.id ? (
                  <div className="space-y-2">
                    <label htmlFor={`decline-${a.id}`} className="block text-sm font-medium text-gray-900">
                      Why are you declining?
                    </label>
                    <textarea
                      id={`decline-${a.id}`}
                      rows={2}
                      maxLength={1000}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="w-full rounded-lg border bg-white p-2 text-sm"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => respond(a.id, false)} disabled={!!busy} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gray-300 bg-white px-5 font-medium hover:bg-gray-50 disabled:opacity-50 whitespace-nowrap">
                        {busy === a.id && <Loader2 className="size-4 animate-spin" aria-hidden="true" />} Send and decline
                      </button>
                      <button type="button" onClick={() => setDeclining(null)} className="min-h-11 px-3 text-sm text-gray-600 hover:underline whitespace-nowrap">
                        Back
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => respond(a.id, true)} disabled={!!busy} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-blue-600 px-5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap">
                      {busy === a.id && <Loader2 className="size-4 animate-spin" aria-hidden="true" />} Accept the agreement
                    </button>
                    <button type="button" onClick={() => setDeclining(a.id)} disabled={!!busy} className="min-h-11 rounded-full border border-gray-300 bg-white px-5 font-medium hover:bg-gray-50 disabled:opacity-50 whitespace-nowrap">
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ) : (
              !inForce && <p className="text-sm text-gray-600">You accepted this agreement. It takes effect on {day(a.startsAt)}.</p>
            )}
          </div>
        );
      })}
    </section>
  );
}
