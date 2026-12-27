"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, UserCheck } from "lucide-react";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import { OrgAssignTutorAction, SetOrgMeetingLinkAction } from "@/server/organization";
import { GetOrgAllocationsAction, GetOrgTutorsAction } from "@/reads/organization";
import type { OrgAllocationRow, OrgTutorRow } from "@/types/organization";
import { useMyOrganization } from "@/components/org/useMyOrganization";

const STATUS_LABEL: Record<string, string> = {
  PENDING_TUTOR_ACCEPTANCE: "Waiting for the tutor to accept",
  PENDING_STUDENT_CONFIRMATION: "Waiting for the family to confirm",
  PENDING_ADMIN_APPROVAL: "Waiting for STC",
  PENDING_CONFIRMATION: "Tutor accepted - add a meeting link",
  ACTIVE: "Active",
};

export default function OrgAllocationsPage() {
  const [rows, setRows] = useState<{ waiting: OrgAllocationRow[]; inProgress: OrgAllocationRow[] } | null>(null);
  const [tutors, setTutors] = useState<OrgTutorRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [tutorId, setTutorId] = useState("");
  const [busy, setBusy] = useState(false);
  const [links, setLinks] = useState<Record<string, string>>({});
  // Allocating, meeting links and messaging come with the Student management tools module; without it STC allocates.
  const { data: mine } = useMyOrganization();
  const selfManaged = !!mine?.organization.activeModules.includes("STUDENT_MANAGEMENT");

  const load = useCallback(async () => {
    const [[aRes, aErr], [tRes]] = await Promise.all([GetOrgAllocationsAction(), GetOrgTutorsAction()]);
    if (aRes?.data) setRows(aRes.data);
    else setError(aErr || aRes?.message || "Could not load");
    setTutors(tRes?.data?.tutors ?? []);
  }, []);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  const saveLink = async (r: OrgAllocationRow) => {
    const url = (links[r.id] ?? "").trim();
    if (!/^https:\/\/\S+$/i.test(url)) return ToastError("Paste the full meeting link, starting with https://");
    const [res, err] = await SetOrgMeetingLinkAction(r.id, url);
    if (res?.success) {
      ToastSuccess("Meeting link saved - the family can join from their schedule");
      void load();
    } else ToastError(err || res?.message || "Could not save the link");
  };

  const readyTutors = useMemo(() => tutors.filter((t) => t.ready), [tutors]);
  const selectable = rows?.waiting.filter((r) => !r.isGroup) ?? [];

  const assign = async () => {
    if (!tutorId || selected.length === 0) return;
    setBusy(true);
    const [res, err] = await OrgAssignTutorAction(selected, tutorId);
    setBusy(false);
    if (!res?.data) return ToastError(err || res?.message || "Could not propose the tutor");
    const ok = res.data.filter((r) => r.success).length;
    const failed = res.data.filter((r) => !r.success);
    if (ok) ToastSuccess(`${ok} proposed - the tutor has been asked to accept`);
    failed.forEach((f) => ToastError(f.message));
    setSelected([]);
    load();
  };

  if (error) return <p className="text-red-600">{error}</p>;
  if (!rows) return <Loader2 className="mx-auto mt-20 size-8 animate-spin text-gray-400" aria-label="Loading" />;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Allocations</h1>
        <p className="text-sm text-gray-600">Match your families with your tutors. The tutor is asked to accept, then classes start at the times the family registered.</p>
      </div>
      {mine && !selfManaged && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          You can see where each family stands, but STC does the allocating and adds meeting links for you. To do it yourselves, add the{" "}
          <strong>Student management tools</strong> module from Pricing &amp; share.
        </p>
      )}

      <section className="space-y-3 rounded-2xl border bg-white p-5">
        <h2 className="font-semibold">Waiting for a tutor ({rows.waiting.length})</h2>
        {rows.waiting.length === 0 ? (
          <p className="text-sm text-gray-500">No one is waiting.</p>
        ) : (
          <>
            <ul className="divide-y">
              {rows.waiting.map((r) => (
                <li key={r.id} className="flex items-center gap-3 py-2.5 text-sm">
                  <input
                    type="checkbox"
                    aria-label={`Select ${r.student} - ${r.subject}`}
                    disabled={r.isGroup || !selfManaged}
                    checked={selected.includes(r.id)}
                    onChange={(e) => setSelected((s) => (e.target.checked ? [...s, r.id] : s.filter((x) => x !== r.id)))}
                    className="size-4 accent-blue-600"
                  />
                  <span className="flex-1">
                    <strong>{r.student}</strong> · {r.subject}
                    {r.isGroup && <span className="ml-2 text-xs text-gray-500">(group class - STC arranges it)</span>}
                  </span>
                  <span className="text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
            {!selfManaged ? null : readyTutors.length === 0 ? (
              <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                None of your tutors is ready yet (STC still has to finish vetting or set their subjects).{" "}
                <Link href="/lms-home/org/tutors" className="font-medium underline whitespace-nowrap">
                  See your tutors
                </Link>
              </p>
            ) : (
              <div className="flex flex-wrap items-end gap-3 border-t pt-3">
                <label className="text-sm">
                  <span className="mb-1 block text-gray-600">Tutor</span>
                  <select value={tutorId} onChange={(e) => setTutorId(e.target.value)} className="min-h-10 rounded-md border px-3 py-2">
                    <option value="">Choose a tutor</option>
                    {readyTutors.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.firstName} {t.lastName} - {t.subjects.join(", ")}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={assign}
                  disabled={busy || !tutorId || selected.length === 0}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
                >
                  {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <UserCheck className="size-4" aria-hidden="true" />}
                  Propose for {selected.length || ""} selected
                </button>
                {selectable.length > 0 && selected.length < selectable.length && (
                  <button type="button" onClick={() => setSelected(selectable.map((r) => r.id))} className="text-sm text-blue-600 hover:underline whitespace-nowrap">
                    Select all
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">In progress and active ({rows.inProgress.length})</h2>
        {rows.inProgress.length === 0 ? (
          <p className="text-sm text-gray-500">Nothing yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border bg-white">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">Subject</th>
                  <th className="px-4 py-3 font-medium">Tutor / class</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Meeting link</th>
                </tr>
              </thead>
              <tbody>
                {rows.inProgress.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="px-4 py-3 font-medium">{r.student}</td>
                    <td className="px-4 py-3">{r.subject}</td>
                    <td className="px-4 py-3">{r.tutor ?? "-"}</td>
                    <td className="px-4 py-3">{STATUS_LABEL[r.status] ?? r.status}</td>
                    <td className="px-4 py-3">
                      {r.status === "PENDING_CONFIRMATION" && !r.isGroup && selfManaged ? (
                        <span className="flex flex-wrap items-center gap-2">
                          <label className="sr-only" htmlFor={`link-${r.id}`}>
                            Meeting link for {r.student}
                          </label>
                          <input
                            id={`link-${r.id}`}
                            type="url"
                            placeholder="https://..."
                            value={links[r.id] ?? ""}
                            onChange={(e) => setLinks((l) => ({ ...l, [r.id]: e.target.value }))}
                            className="w-56 rounded-md border px-2 py-1.5"
                          />
                          <button type="button" onClick={() => void saveLink(r)} className="rounded-full bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap">
                            Save
                          </button>
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
