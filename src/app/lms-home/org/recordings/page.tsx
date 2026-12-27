"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Film, Loader2, Lock, Play } from "lucide-react";
import RecordingPlayerDialog from "@/components/live-class/RecordingPlayerDialog";
import { GetMyOrgRecordingsAction } from "@/reads/organization";
import type { OrgRecordingRow } from "@/types/organization";
import { useUser } from "@/contexts/user-context";
import { isOrgOwner } from "@/components/org/org-access";

const day = (d: string) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

// Class recordings module: the owner and staff with Recordings access watch recordings of the organisation's classes held since
// STC approved it - in-app recordings through STC's signed player, external ones through their saved link.
export default function OrgRecordingsPage() {
  const { user } = useUser();
  const [data, setData] = useState<{ since: string; recordings: OrgRecordingRow[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState<OrgRecordingRow | null>(null);

  useEffect(() => {
    queueMicrotask(async () => {
      const [res, err] = await GetMyOrgRecordingsAction();
      if (res?.success && res.data) setData(res.data);
      else setError(err || res?.message || "Could not load recordings");
    });
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Recordings</h1>
        <p className="text-sm text-gray-600">Recordings of your classes, newest first.{data ? ` Covers classes held since ${day(data.since)}, when STC approved Class recordings.` : ""}</p>
      </div>
      {error ? (
        <div className="flex items-start gap-3 rounded-2xl border bg-white p-5 text-sm text-gray-700">
          <Lock className="mt-0.5 size-4 shrink-0 text-gray-500" aria-hidden="true" />
          <p>
            {error}
            {isOrgOwner(user) && (
              <>
                {" "}
                <Link href="/lms-home/org/modules" className="font-medium text-blue-600 hover:underline">
                  Pricing &amp; share
                </Link>
              </>
            )}
          </p>
        </div>
      ) : !data ? (
        <Loader2 className="mx-auto mt-10 size-8 animate-spin text-gray-400" aria-label="Loading" />
      ) : data.recordings.length === 0 ? (
        <div className="rounded-2xl border bg-white p-10 text-center">
          <Film className="mx-auto size-10 text-gray-300" aria-hidden="true" />
          <p className="mt-3 text-gray-600">No recordings yet. In-app classes your tutors record, and recording links saved on external classes, appear here.</p>
        </div>
      ) : (
        <ul className="divide-y rounded-2xl border bg-white">
          {data.recordings.map((r) => (
            <li key={r.lessonId} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <p className="font-medium text-gray-900">{r.title}</p>
                <p className="text-gray-500">
                  {r.courseTitle}
                  {r.tutorName ? ` · ${r.tutorName}` : ""} · {day(r.date)} · {r.durationMinutes} min
                </p>
              </div>
              {r.kind === "IN_APP" ? (
                <button type="button" onClick={() => setPlaying(r)} className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1.5 font-semibold text-white hover:bg-blue-700 whitespace-nowrap">
                  <Play className="size-4" fill="currentColor" aria-hidden="true" /> Watch
                </button>
              ) : (
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline whitespace-nowrap">
                  Open recording <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
      <RecordingPlayerDialog lessonId={playing?.lessonId ?? null} title={playing?.title} onClose={() => setPlaying(null)} />
    </div>
  );
}
