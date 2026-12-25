"use client";

import { useEffect, useState } from "react";
import { Loader2, MonitorPlay } from "lucide-react";
import { GetMyOrgUsageAction } from "@/server/organization";
import type { OrgUsageLog } from "@/types/organization";

const thisMonth = () => new Date().toISOString().slice(0, 7);
const day = (d: string) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short" });
const money = (currency: string, n: number) => {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(n);
  } catch {
    return `${currency} ${n.toLocaleString()}`;
  }
};

// The organisation's in-app classroom log: every in-app class, who was in it and for how long, and what it costs so far.
export default function OrgUsagePage() {
  const [month, setMonth] = useState(thisMonth());
  const [data, setData] = useState<OrgUsageLog | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(async () => {
      setData(null);
      const [res, err] = await GetMyOrgUsageAction(month);
      if (res?.success && res.data) {
        setData(res.data);
        setError(null);
      } else setError(err || res?.message || "Could not load your in-app classes");
    });
  }, [month]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">In-app classroom</h1>
          <p className="text-sm text-gray-600">
            Every class held in STC&apos;s in-app classroom, who joined and for how long. Each person&apos;s minutes (the tutor&apos;s too) are charged at STC&apos;s
            price; the month is invoiced in the first week of the next. Classes on your own meeting links cost nothing.
          </p>
        </div>
        <label className="text-sm">
          <span className="mr-2 text-gray-600">Month</span>
          <input type="month" value={month} max={thisMonth()} onChange={(e) => e.target.value && setMonth(e.target.value)} className="rounded-md border px-2 py-1.5" />
        </label>
      </div>

      {error ? (
        <p className="text-red-600">{error}</p>
      ) : !data ? (
        <Loader2 className="mx-auto mt-10 size-8 animate-spin text-gray-400" aria-label="Loading" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border bg-white p-5">
              <p className="text-sm text-gray-500">In-app classes</p>
              <p className="text-3xl font-bold tabular-nums">{data.totals.classes}</p>
            </div>
            <div className="rounded-2xl border bg-white p-5">
              <p className="text-sm text-gray-500">Participant-minutes</p>
              <p className="text-3xl font-bold tabular-nums">{data.totals.participantMinutes.toLocaleString()}</p>
            </div>
            <div className="rounded-2xl bg-[#1800ad] p-5 text-white">
              <p className="text-sm text-white/75">{month === thisMonth() ? "So far this month" : "For the month"}</p>
              <p className="text-3xl font-bold tabular-nums">{data.price ? money(data.price.currency, data.totals.cost ?? 0) : "-"}</p>
              <p className="mt-1 text-xs text-white/75">
                {data.price ? `${money(data.price.currency, data.price.perParticipantMinute)} a participant-minute, before ${data.vatPercent}% VAT` : "STC has not set an in-app price yet - use meeting links"}
              </p>
            </div>
          </div>

          {data.classes.length === 0 ? (
            <div className="rounded-2xl border bg-white p-10 text-center">
              <MonitorPlay className="mx-auto size-10 text-gray-300" aria-hidden="true" />
              <p className="mt-3 text-gray-600">No in-app classes this month.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border bg-white">
              <table className="w-full min-w-[820px] text-sm">
                <thead className="bg-gray-50 text-left text-gray-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Class</th>
                    <th className="px-4 py-3 font-medium">Who joined</th>
                    <th className="px-4 py-3 text-right font-medium">Participant-minutes</th>
                    <th className="px-4 py-3 text-right font-medium">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {data.classes.map((c) => (
                    <tr key={c.lessonId} className="border-t align-top">
                      <td className="whitespace-nowrap px-4 py-3 text-gray-600">{day(c.date)}</td>
                      <td className="px-4 py-3">
                        <span className="font-medium">{c.title}</span>
                        <span className="block text-xs text-gray-500">
                          {c.courseTitle}
                          {c.tutorName ? ` · ${c.tutorName}` : ""} · {c.scheduledMinutes} min booked
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {c.participants.length === 0 ? (
                          <span className="text-gray-400">{c.status === "SCHEDULED" ? "Not held yet" : "Nobody joined"}</span>
                        ) : (
                          <ul className="space-y-0.5">
                            {c.participants.map((p, i) => (
                              <li key={i}>
                                {p.name} <span className="text-gray-400">({p.role.toLowerCase()})</span> · {p.minutes} min
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">{c.participantMinutes}</td>
                      <td className="px-4 py-3 text-right font-medium tabular-nums">{c.cost === null || !data.price ? "-" : money(data.price.currency, c.cost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
