"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Flag, Loader2 } from "lucide-react";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import { ApproveOrgHodSessionAction, FlagOrgHodSessionAction } from "@/server/organization";
import { GetOrgHodProgressAction, GetOrgHodSessionsAction, GetOrgHodTutorsAction } from "@/reads/organization";
import type { OrgHodProgressRow, OrgHodTutorCard } from "@/types/organization";
import type { Lesson } from "@/types/lesson";

type Tab = "ongoing" | "completed" | "upcoming" | "progress";
const TABS: { key: Tab; label: string }[] = [
  { key: "ongoing", label: "Sessions to review" },
  { key: "completed", label: "Reviewed" },
  { key: "upcoming", label: "Upcoming" },
  { key: "progress", label: "Learner progress" },
];

const when = (d: string) => new Date(d).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const courseTitle = (l: Lesson) => (typeof l.course === "object" && l.course ? (l.course as { title?: string }).title : undefined);
const reportText = (l: Lesson) =>
  Object.entries(l.sessionReport ?? {})
    .filter(([, v]) => typeof v === "string" && v.trim())
    .map(([k, v]) => `${k.replace(/([A-Z])/g, " $1").toLowerCase()}: ${v}`);

// For the owner (all its tutors) and heads of department (their chosen tutors): tutor overview, session review and progress.
export default function OrgDepartmentPage() {
  const [tutors, setTutors] = useState<OrgHodTutorCard[] | null>(null);
  const [tab, setTab] = useState<Tab>("ongoing");
  const [sessions, setSessions] = useState<Lesson[] | null>(null);
  const [progress, setProgress] = useState<OrgHodProgressRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const loadTutors = useCallback(async () => {
    const [res, err] = await GetOrgHodTutorsAction();
    if (res?.success) setTutors(res.data ?? []);
    else setError(err || res?.message || "Could not load your department");
  }, []);

  const loadTab = useCallback(async (t: Tab) => {
    if (t === "progress") {
      setProgress(null);
      const [res, err] = await GetOrgHodProgressAction();
      if (res?.success) setProgress(res.data ?? []);
      else ToastError(err || res?.message || "Could not load progress");
      return;
    }
    setSessions(null);
    const [res, err] = await GetOrgHodSessionsAction(t);
    if (res?.success) setSessions(res.data ?? []);
    else ToastError(err || res?.message || "Could not load sessions");
  }, []);

  useEffect(() => {
    queueMicrotask(() => void loadTutors());
  }, [loadTutors]);
  useEffect(() => {
    queueMicrotask(() => void loadTab(tab));
  }, [tab, loadTab]);

  const approve = async (l: Lesson) => {
    setBusy(l.id);
    const [res, err] = await ApproveOrgHodSessionAction(l.id);
    setBusy(null);
    if (res?.success) {
      ToastSuccess("Session approved");
      void loadTab(tab);
      void loadTutors();
    } else ToastError(err || res?.message || "Could not approve");
  };
  const flag = async (l: Lesson) => {
    const reason = window.prompt("Why are you flagging this session?");
    if (!reason?.trim()) return;
    setBusy(l.id);
    const [res, err] = await FlagOrgHodSessionAction(l.id, reason.trim());
    setBusy(null);
    if (res?.success) {
      ToastSuccess("Session flagged");
      void loadTab(tab);
      void loadTutors();
    } else ToastError(err || res?.message || "Could not flag");
  };

  if (error) return <p className="text-red-600">{error}</p>;
  if (!tutors) return <Loader2 className="mx-auto mt-20 size-8 animate-spin text-gray-400" aria-label="Loading" />;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Department</h1>
        <p className="text-sm text-gray-600">The tutors you oversee, their finished sessions to review, and how their learners are doing.</p>
      </div>

      {tutors.length === 0 ? (
        <p className="rounded-2xl border bg-white p-8 text-center text-gray-500">No tutors to oversee yet.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tutors.map((t) => (
            <li key={t.id} className="rounded-2xl border bg-white p-4">
              <p className="font-semibold text-gray-900">{t.name}</p>
              <dl className="mt-2 grid grid-cols-2 gap-1 text-sm text-gray-600">
                <dt>Courses</dt>
                <dd className="text-right tabular-nums">{t.courses}</dd>
                <dt>Learners</dt>
                <dd className="text-right tabular-nums">{t.learners}</dd>
                <dt>Upcoming classes</dt>
                <dd className="text-right tabular-nums">{t.upcomingClasses}</dd>
                <dt>Classes, last 30 days</dt>
                <dd className="text-right tabular-nums">{t.classesLast30Days}</dd>
                <dt>To review</dt>
                <dd className={`text-right tabular-nums ${t.sessionsToReview ? "font-semibold text-amber-700" : ""}`}>{t.sessionsToReview}</dd>
              </dl>
            </li>
          ))}
        </ul>
      )}

      <div role="tablist" aria-label="Department views" className="flex flex-wrap gap-2 border-b">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium transition-colors ${tab === t.key ? "border-blue-600 text-blue-600" : "border-transparent text-gray-600 hover:text-gray-900"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "progress" ? (
        !progress ? (
          <Loader2 className="mx-auto size-6 animate-spin text-gray-400" aria-label="Loading" />
        ) : progress.length === 0 ? (
          <p className="text-sm text-gray-500">No learners yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border bg-white">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-gray-50 text-left text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Learner</th>
                  <th className="px-4 py-3 font-medium">Course</th>
                  <th className="px-4 py-3 font-medium">Tutor</th>
                  <th className="px-4 py-3 text-right font-medium">Progress</th>
                  <th className="px-4 py-3 text-right font-medium">Attendance</th>
                  <th className="px-4 py-3 text-right font-medium">Graded work</th>
                </tr>
              </thead>
              <tbody>
                {progress.map((r) => (
                  <tr key={r.courseEnrollmentId} className="border-t">
                    <td className="px-4 py-3 font-medium">{r.learnerName}</td>
                    <td className="px-4 py-3">{r.courseTitle}</td>
                    <td className="px-4 py-3">{r.tutorName}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{r.status === "COMPLETED" ? "Finished" : `${r.progressPercent}%`}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{r.attendanceRate === null ? "-" : `${r.attendanceRate}% of ${r.classesMarked}`}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{r.gradedScore === null ? "-" : `${r.gradedScore}%`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : !sessions ? (
        <Loader2 className="mx-auto size-6 animate-spin text-gray-400" aria-label="Loading" />
      ) : sessions.length === 0 ? (
        <p className="text-sm text-gray-500">{tab === "ongoing" ? "Nothing waiting for review." : "No sessions here."}</p>
      ) : (
        <ul className="space-y-3">
          {sessions.map((l) => {
            const report = reportText(l);
            return (
              <li key={l.id} className="space-y-2 rounded-2xl border bg-white p-4 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {l.title}
                      {courseTitle(l) ? ` · ${courseTitle(l)}` : ""}
                    </p>
                    <p className="text-gray-500">
                      {when(l.scheduledDate)} · {l.durationMinutes} min scheduled
                      {l.verification ? ` · ${l.verification.billableMinutes} min verified` : ""}
                    </p>
                  </div>
                  {l.reviewStatus === "APPROVED" && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700 whitespace-nowrap shrink-0">Approved</span>}
                  {l.reviewStatus === "FLAGGED" && (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-800 whitespace-nowrap shrink-0" title={l.flagReason}>
                      Flagged
                    </span>
                  )}
                </div>
                {!!l.verification?.flags?.length && (
                  <p className="text-amber-800">Warnings: {l.verification.flags.map((f) => String(f).toLowerCase().replace(/_/g, " ")).join(", ")}</p>
                )}
                {report.length > 0 ? (
                  <ul className="list-disc space-y-0.5 pl-5 text-gray-700">
                    {report.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                ) : (
                  tab !== "upcoming" && <p className="text-gray-500">The tutor has not filed a report yet.</p>
                )}
                {tab === "ongoing" && (
                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => void approve(l)}
                      disabled={busy === l.id || report.length === 0}
                      className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
                    >
                      <CheckCircle2 className="size-4" aria-hidden="true" /> Approve
                    </button>
                    <button type="button" onClick={() => void flag(l)} disabled={busy === l.id} className="inline-flex items-center gap-1.5 text-amber-800 hover:underline disabled:opacity-50 whitespace-nowrap">
                      <Flag className="size-4" aria-hidden="true" /> Flag
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
