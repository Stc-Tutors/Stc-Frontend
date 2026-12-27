"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock, Loader2, Mail, Send, XCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import { DecideOrgTutorApplicationAction, InviteOrgTutorAction, RevokeOrgTutorInviteAction } from "@/server/organization";
import { GetOrgTutorsAction } from "@/reads/organization";
import type { OrgTutorApplicationRow, OrgTutorOverview } from "@/types/organization";

function ApplicationCard({ a, onDone }: { a: OrgTutorApplicationRow; onDone: () => void }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const canDecide = a.orgReviewStatus === "PENDING" && !!a.submittedAt;

  const decide = async (approve: boolean) => {
    if (!approve && !note.trim()) return ToastError("Please give a reason - the applicant will see it");
    setBusy(true);
    const [res, err] = await DecideOrgTutorApplicationAction(a.id, approve, note.trim() || undefined);
    setBusy(false);
    if (res?.success) {
      ToastSuccess(res.message || "Saved");
      onDone();
    } else ToastError(err || res?.message || "Could not save");
  };

  return (
    <div className="space-y-3 rounded-2xl border bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-semibold text-gray-900">
          {a.applicant ? `${a.applicant.firstName} ${a.applicant.lastName}` : "Applicant"}
          {a.applicant?.email && <span className="ml-2 text-sm font-normal text-gray-500">{a.applicant.email}</span>}
        </p>
        <span className={`rounded-full px-2.5 py-0.5 text-xs ${canDecide ? "bg-amber-50 text-amber-800" : "bg-gray-100 text-gray-700"}`}>{a.stage}</span>
      </div>
      {a.submittedAt && (
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          {a.qualifications && (
            <div className="sm:col-span-2">
              <dt className="text-gray-500">Qualifications</dt>
              <dd className="whitespace-pre-line">{a.qualifications}</dd>
            </div>
          )}
          {a.yearsOfExperience !== undefined && (
            <div>
              <dt className="text-gray-500">Experience</dt>
              <dd>{a.yearsOfExperience} years</dd>
            </div>
          )}
          {a.countryOfResidence && (
            <div>
              <dt className="text-gray-500">Country</dt>
              <dd>{a.countryOfResidence}</dd>
            </div>
          )}
          {a.teaching.length > 0 && (
            <div className="sm:col-span-2">
              <dt className="text-gray-500">Wants to teach</dt>
              <dd>
                {a.teaching.map((t, i) => (
                  <p key={i}>
                    <span className="font-medium">{t.service}</span>: {t.subjects.join(", ") || "-"}
                    {t.levels.length > 0 && <span className="text-gray-500"> ({t.levels.join(", ")})</span>}
                  </p>
                ))}
              </dd>
            </div>
          )}
        </dl>
      )}
      {a.orgReviewNote && <p className="text-sm text-gray-600">Your note: {a.orgReviewNote}</p>}
      {canDecide && (
        <div className="space-y-2 border-t pt-3">
          <Textarea rows={2} placeholder="Note to the applicant (required to turn down)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} />
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => decide(true)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap">
              <CheckCircle2 className="size-4" aria-hidden="true" /> Approve and send to STC
            </button>
            <button type="button" disabled={busy} onClick={() => decide(false)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50 whitespace-nowrap">
              <XCircle className="size-4" aria-hidden="true" /> Turn down
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrgTutorsPage() {
  const [data, setData] = useState<OrgTutorOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    const [res, err] = await GetOrgTutorsAction();
    if (res?.data) {
      setData(res.data);
      setError(null);
    } else setError(err || res?.message || "Could not load your tutors");
  }, []);

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const [res, err] = await InviteOrgTutorAction(email.trim(), firstName.trim() || undefined);
    setSending(false);
    if (res?.success) {
      ToastSuccess(`Invitation sent to ${email.trim()}`);
      setEmail("");
      setFirstName("");
      load();
    } else ToastError(err || res?.message || "Could not send the invitation");
  };

  const revoke = async (id: string) => {
    const [res, err] = await RevokeOrgTutorInviteAction(id);
    if (res?.success) load();
    else ToastError(err || res?.message || "Could not revoke");
  };

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <Loader2 className="mx-auto mt-20 size-8 animate-spin text-gray-400" aria-label="Loading" />;

  const waitingForYou = data.applications.filter((a) => a.orgReviewStatus === "PENDING" && a.submittedAt);
  const others = data.applications.filter((a) => !(a.orgReviewStatus === "PENDING" && a.submittedAt));
  const openInvites = data.invites.filter((i) => i.status === "PENDING" && new Date(i.expiresAt) > new Date());

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Your tutors</h1>
        <p className="text-sm text-gray-600">
          Invite tutors to apply. You review each application first; STC then does its full checks (documents, references, vetting) and sets the subjects they may teach.
          Your tutors only teach your families, and you pay them directly.
        </p>
      </div>

      <section className="grid gap-6 rounded-2xl border bg-white p-5 md:grid-cols-12">
        <form onSubmit={invite} className="space-y-3 md:col-span-5">
          <h2 className="font-semibold">Invite a tutor</h2>
          <div className="space-y-1.5">
            <Label htmlFor="inv-name">First name (optional)</Label>
            <Input id="inv-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} maxLength={60} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="inv-email">Email</Label>
            <Input id="inv-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <button type="submit" disabled={sending || !email.trim()} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap">
            {sending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />} Send invitation
          </button>
          <p className="text-xs text-gray-500">The link works for 14 days and only with this email.</p>
        </form>
        <div className="min-w-0 md:col-span-7">
          <h2 className="mb-2 font-semibold">Unused invitations ({openInvites.length})</h2>
          {openInvites.length === 0 ? (
            <p className="text-sm text-gray-500">None.</p>
          ) : (
            <ul className="divide-y text-sm">
              {openInvites.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span className="flex min-w-0 flex-wrap items-center gap-2">
                    <Mail className="size-4 shrink-0 text-gray-400" aria-hidden="true" />
                    <span className="min-w-0 flex-1 basis-40 [overflow-wrap:anywhere] sm:flex-none sm:basis-auto">
                      {i.firstName ? `${i.firstName} · ` : ""}
                      {i.email}
                    </span>
                    <span className="whitespace-nowrap text-gray-500">until {new Date(i.expiresAt).toLocaleDateString()}</span>
                  </span>
                  <button type="button" onClick={() => revoke(i.id)} className="text-red-600 hover:underline whitespace-nowrap">
                    Revoke
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Waiting for your review ({waitingForYou.length})</h2>
        {waitingForYou.length === 0 ? <p className="text-sm text-gray-500">Nothing to review.</p> : waitingForYou.map((a) => <ApplicationCard key={a.id} a={a} onDone={load} />)}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Tutors ({data.tutors.length})</h2>
        {data.tutors.length === 0 ? (
          <p className="text-sm text-gray-500">No tutors yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border bg-white">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Subjects (set by STC)</th>
                  <th className="px-4 py-3 font-medium">Ready to teach</th>
                </tr>
              </thead>
              <tbody>
                {data.tutors.map((t) => (
                  <tr key={t.id} className="border-t align-top">
                    <td className="px-4 py-3 font-medium">
                      {t.firstName} {t.lastName}
                      {t.email && <p className="text-xs font-normal text-gray-500">{t.email}</p>}
                    </td>
                    <td className="px-4 py-3">{t.subjects.length ? t.subjects.join(", ") : <span className="text-gray-400">Not set yet</span>}</td>
                    <td className="px-4 py-3">
                      {t.ready ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="size-4" aria-hidden="true" /> Yes
                        </span>
                      ) : (
                        <span className="inline-flex items-start gap-1 text-amber-700">
                          <Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {t.blockedReason}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {others.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Other applications</h2>
          {others.map((a) => (
            <ApplicationCard key={a.id} a={a} onDone={load} />
          ))}
        </section>
      )}
    </div>
  );
}
