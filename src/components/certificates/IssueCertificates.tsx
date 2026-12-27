"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Award, Download, Loader2, Search } from "lucide-react";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import { IssueCertificateAction } from "@/server/certificate";
import { GetIssuableCertificatesAction } from "@/reads/certificate";
import type { IssuableCertificateRow } from "@/types/certificate";

const today = () => new Date().toISOString().slice(0, 10);

// For whoever issues certificates (a tutor, an organisation owner, STC staff): learners on courses that give a certificate,
// with a completion date and an Issue button, or the certificate already issued.
export default function IssueCertificates({ intro }: { intro?: string }) {
  const [rows, setRows] = useState<IssuableCertificateRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dates, setDates] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    const [res, err] = await GetIssuableCertificatesAction();
    if (res?.success) setRows(res.data ?? []);
    else setError(err || res?.message || "Could not load learners");
  }, []);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (rows ?? []).filter((r) => !t || r.learnerName.toLowerCase().includes(t) || r.courseTitle.toLowerCase().includes(t));
  }, [rows, q]);

  const issue = async (row: IssuableCertificateRow) => {
    const completedOn = dates[row.courseEnrollmentId] || today();
    if (!window.confirm(`Issue a certificate to ${row.learnerName} for ${row.courseTitle}, completed ${completedOn}? Their family is told straight away.`)) return;
    setBusy(row.courseEnrollmentId);
    const [res, err] = await IssueCertificateAction(row.courseEnrollmentId, completedOn);
    setBusy(null);
    if (res?.success) {
      ToastSuccess(`Certificate ${res.data?.code ?? ""} issued`);
      void load();
    } else ToastError(err || res?.message || "Could not issue the certificate");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Certificates</h1>
        <p className="text-sm text-gray-600">
          {intro ?? "Learners on courses that give a certificate. Issue one when a learner has finished; the family can download it and anyone can check it."}
        </p>
      </div>

      {error ? (
        <p className="text-red-600">{error}</p>
      ) : !rows ? (
        <Loader2 className="mx-auto mt-10 size-8 animate-spin text-gray-400" aria-label="Loading" />
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border bg-white p-10 text-center">
          <Award className="mx-auto size-10 text-gray-300" aria-hidden="true" />
          <p className="mt-3 text-gray-600">No learners on courses that give a certificate. STC switches certificates on per course or programme.</p>
        </div>
      ) : (
        <>
          <label className="relative block max-w-sm">
            <span className="sr-only">Search learners or courses</span>
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search learner or course" className="w-full rounded-md border py-2 pl-9 pr-3 text-sm" />
          </label>
          <div className="overflow-x-auto rounded-2xl border bg-white">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-gray-50 text-left text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Learner</th>
                  <th className="px-4 py-3 font-medium">Course</th>
                  <th className="px-4 py-3 font-medium">Progress</th>
                  <th className="px-4 py-3 font-medium">Certificate</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.courseEnrollmentId} className="border-t align-middle">
                    <td className="px-4 py-3 font-medium">{r.learnerName}</td>
                    <td className="px-4 py-3">
                      {r.courseTitle}
                      {r.serviceName && <span className="block text-xs text-gray-500">{r.serviceName}</span>}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-gray-600">
                      {r.status === "COMPLETED" ? "Finished" : `${Math.round(r.progressPercent)}%`}
                    </td>
                    <td className="px-4 py-3">
                      {r.certificate ? (
                        <span className="flex flex-wrap items-center gap-3">
                          <span className="font-mono text-xs text-emerald-700">{r.certificate.code}</span>
                          <a href={`/api/certificates/${r.certificate.id}/pdf`} className="inline-flex items-center gap-1 text-blue-600 hover:underline whitespace-nowrap">
                            <Download className="size-4" aria-hidden="true" /> PDF
                          </a>
                        </span>
                      ) : (
                        <span className="flex flex-wrap items-center gap-2">
                          <label className="sr-only" htmlFor={`done-${r.courseEnrollmentId}`}>
                            Completion date for {r.learnerName}
                          </label>
                          <input
                            id={`done-${r.courseEnrollmentId}`}
                            type="date"
                            max={today()}
                            value={dates[r.courseEnrollmentId] ?? today()}
                            onChange={(e) => setDates((d) => ({ ...d, [r.courseEnrollmentId]: e.target.value }))}
                            className="rounded-md border px-2 py-1.5"
                          />
                          <button
                            type="button"
                            onClick={() => void issue(r)}
                            disabled={busy === r.courseEnrollmentId}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1.5 font-semibold text-white transition-colors duration-150 hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
                          >
                            {busy === r.courseEnrollmentId ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Award className="size-4" aria-hidden="true" />}
                            Issue
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
