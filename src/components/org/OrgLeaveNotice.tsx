"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import { GiveOrgLeaveNoticeAction, WithdrawOrgLeaveNoticeAction } from "@/server/organization";
import type { Organization } from "@/types/organization";

const NOTICE_DAYS = 7;
const day = (d: Date) => d.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

// The programme continues automatically at each end date; the organisation leaves only by giving notice at least 7 days before.
export default function OrgLeaveNotice({ org, onChanged }: { org: Organization; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  if (!org.termEndsAt || (org.status !== "APPROVED" && org.status !== "SUSPENDED")) return null;
  const end = new Date(org.termEndsAt);
  const lastDay = new Date(end.getTime() - NOTICE_DAYS * 864e5);

  const send = async (give: boolean) => {
    setBusy(true);
    const [res, err] = give ? await GiveOrgLeaveNoticeAction(reason.trim() || undefined) : await WithdrawOrgLeaveNoticeAction();
    setBusy(false);
    if (res?.success) {
      ToastSuccess(give ? "Notice given" : "Notice withdrawn - your programme continues");
      setOpen(false);
      setReason("");
      onChanged();
    } else ToastError(err || res?.message || "Could not save");
  };

  return (
    <section className="space-y-3 rounded-2xl border bg-white p-5 text-sm">
      <h2 className="font-semibold text-gray-900">Your programme with STC</h2>
      {org.leaveNoticeAt ? (
        <>
          <p className="text-gray-700">
            You gave notice to leave. Your organisation starts closing on STC on <strong>{day(end)}</strong>: your page goes offline and nothing new can be booked, but classes already booked still go ahead.
          </p>
          <button type="button" onClick={() => send(false)} disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gray-300 px-5 font-medium hover:bg-gray-50 disabled:opacity-50 whitespace-nowrap">
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />} Withdraw notice and stay
          </button>
        </>
      ) : (
        <>
          <p className="text-gray-700">
            Your programme runs to <strong>{day(end)}</strong> and then continues automatically. To leave on that date instead, give notice by {day(lastDay)}.
          </p>
          {open ? (
            <div className="space-y-2">
              <label htmlFor="leave-reason" className="block font-medium text-gray-900">
                Why are you leaving? (optional)
              </label>
              <textarea id="leave-reason" rows={2} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-lg border p-2" />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => send(true)} disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-blue-600 px-5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap">
                  {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />} Give notice to leave on {day(end)}
                </button>
                <button type="button" onClick={() => setOpen(false)} className="min-h-11 px-3 text-gray-600 hover:underline whitespace-nowrap">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded-full border border-gray-300 px-5 font-medium hover:bg-gray-50 whitespace-nowrap">
              Give notice to leave
            </button>
          )}
        </>
      )}
    </section>
  );
}
