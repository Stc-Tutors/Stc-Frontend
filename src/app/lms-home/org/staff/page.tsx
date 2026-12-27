"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Mail, Send, UserMinus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import {
  InviteOrgStaffAction,
  RemoveOrgStaffAction,
  RevokeOrgStaffInviteAction,
  SetOrgStaffHodAction,
  SetOrgStaffPermissionsAction,
} from "@/server/organization";
import { GetOrgStaffAction, GetOrgTutorsAction } from "@/reads/organization";
import { ORG_STAFF_PERMISSION_LABELS, type OrgStaffOverview, type OrgStaffPermission } from "@/types/organization";

function PermissionPicker({ value, onChange, idPrefix }: { value: OrgStaffPermission[]; onChange: (v: OrgStaffPermission[]) => void; idPrefix: string }) {
  const toggle = (p: OrgStaffPermission) => onChange(value.includes(p) ? value.filter((x) => x !== p) : [...value, p]);
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {(Object.keys(ORG_STAFF_PERMISSION_LABELS) as OrgStaffPermission[]).map((p) => (
        <label key={p} htmlFor={`${idPrefix}-${p}`} className="flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 text-sm hover:bg-gray-50">
          <input id={`${idPrefix}-${p}`} type="checkbox" checked={value.includes(p)} onChange={() => toggle(p)} className="mt-0.5 size-4" />
          <span>
            <span className="font-medium">{ORG_STAFF_PERMISSION_LABELS[p].label}</span>
            <span className="block text-xs text-gray-500">{ORG_STAFF_PERMISSION_LABELS[p].hint}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

const withoutKey = <T,>(o: Record<string, T>, key: string): Record<string, T> => Object.fromEntries(Object.entries(o).filter(([k]) => k !== key));

// The owner's staff: invite by email with what each may do, change it later, or remove them.
export default function OrgStaffPage() {
  const [data, setData] = useState<OrgStaffOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [picked, setPicked] = useState<OrgStaffPermission[]>([]);
  const [sending, setSending] = useState(false);
  const [editing, setEditing] = useState<Record<string, OrgStaffPermission[]>>({});
  // Head of department: which staff card has the tutor picker open, and the organisation's tutors to pick from.
  const [hodFor, setHodFor] = useState<string | null>(null);
  const [hodPick, setHodPick] = useState<string[]>([]);
  const [tutors, setTutors] = useState<{ id: string; name: string }[]>([]);

  const load = useCallback(async () => {
    const [res, err] = await GetOrgStaffAction();
    if (res?.success && res.data) setData(res.data);
    else setError(err || res?.message || "Could not load your staff");
  }, []);
  useEffect(() => {
    queueMicrotask(() => void load());
    queueMicrotask(async () => {
      const [res] = await GetOrgTutorsAction();
      if (res?.success) setTutors((res.data?.tutors ?? []).map((t) => ({ id: t.id, name: `${t.firstName} ${t.lastName}`.trim() })));
    });
  }, [load]);

  const saveHod = async (id: string) => {
    const [res, err] = await SetOrgStaffHodAction(id, hodPick);
    if (res?.success) {
      ToastSuccess(hodPick.length ? "Head of department saved" : "No longer a head of department");
      setHodFor(null);
      void load();
    } else ToastError(err || res?.message || "Could not save");
  };

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!picked.length) return ToastError("Tick at least one thing they may do");
    setSending(true);
    const [res, err] = await InviteOrgStaffAction(email.trim(), firstName.trim() || undefined, picked);
    setSending(false);
    if (res?.success) {
      ToastSuccess(`Invitation sent to ${email.trim()}`);
      setEmail("");
      setFirstName("");
      setPicked([]);
      void load();
    } else ToastError(err || res?.message || "Could not send the invitation");
  };

  const savePermissions = async (id: string) => {
    const next = editing[id];
    if (!next?.length) return ToastError("Tick at least one thing they may do, or remove them");
    const [res, err] = await SetOrgStaffPermissionsAction(id, next);
    if (res?.success) {
      ToastSuccess("Saved - it applies on their next click");
      setEditing((e) => withoutKey(e, id));
      void load();
    } else ToastError(err || res?.message || "Could not save");
  };

  const remove = async (id: string, name: string) => {
    if (!window.confirm(`Remove ${name}? Their login stops working at once.`)) return;
    const [res, err] = await RemoveOrgStaffAction(id);
    if (res?.success) {
      ToastSuccess(`${name} removed`);
      void load();
    } else ToastError(err || res?.message || "Could not remove");
  };

  const revoke = async (id: string) => {
    const [res, err] = await RevokeOrgStaffInviteAction(id);
    if (res?.success) void load();
    else ToastError(err || res?.message || "Could not revoke");
  };

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <Loader2 className="mx-auto mt-20 size-8 animate-spin text-gray-400" aria-label="Loading" />;
  const active = data.staff.filter((s) => s.active);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Staff</h1>
        <p className="text-sm text-gray-600">
          People who help you run your service. Each sees only what you tick. Your plan, invoices, modules, agreements, leaving STC and staff stay with you.
        </p>
      </div>

      <form onSubmit={invite} className="space-y-4 rounded-2xl border bg-white p-6">
        <h2 className="font-semibold text-gray-900">Invite someone</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="staff-email">Email (not yet on STC)</Label>
            <Input id="staff-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="staff-first">First name (optional)</Label>
            <Input id="staff-first" maxLength={60} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          </div>
        </div>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">What they may do</legend>
          <PermissionPicker value={picked} onChange={setPicked} idPrefix="new" />
        </fieldset>
        <button
          type="submit"
          disabled={sending}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 font-semibold text-white transition-colors duration-150 hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
        >
          {sending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
          Send invitation
        </button>
        <p className="text-xs text-gray-500">The link works for 14 days. On a monthly plan, your plan&apos;s admin accounts (including yours) limit how many staff you can have.</p>
      </form>

      <section className="space-y-3">
        <h2 className="font-semibold text-gray-900">Your staff</h2>
        {active.length === 0 ? (
          <p className="rounded-2xl border bg-white p-6 text-sm text-gray-500">No staff yet.</p>
        ) : (
          <ul className="space-y-3">
            {active.map((s) => {
              const draft = editing[s.id];
              const name = `${s.firstName} ${s.lastName}`.trim();
              return (
                <li key={s.id} className="space-y-3 rounded-2xl border bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">{name}</p>
                      <p className="text-sm text-gray-500">{s.email}</p>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
                      {!draft && (
                        <button type="button" onClick={() => setEditing((e) => ({ ...e, [s.id]: s.permissions }))} className="font-medium text-blue-600 hover:underline whitespace-nowrap">
                          Change access
                        </button>
                      )}
                      {hodFor !== s.id && (
                        <button
                          type="button"
                          onClick={() => {
                            setHodFor(s.id);
                            setHodPick(s.hodTutorIds ?? []);
                          }}
                          className="font-medium text-blue-600 hover:underline whitespace-nowrap"
                        >
                          Head of department
                        </button>
                      )}
                      <button type="button" onClick={() => void remove(s.id, name)} className="inline-flex items-center gap-1 text-red-600 hover:underline whitespace-nowrap">
                        <UserMinus className="size-4" aria-hidden="true" /> Remove
                      </button>
                    </div>
                  </div>
                  {draft ? (
                    <div className="space-y-3">
                      <PermissionPicker value={draft} onChange={(v) => setEditing((e) => ({ ...e, [s.id]: v }))} idPrefix={s.id} />
                      <div className="flex gap-3 text-sm">
                        <button type="button" onClick={() => void savePermissions(s.id)} className="rounded-full bg-blue-600 px-4 py-1.5 font-semibold text-white hover:bg-blue-700 whitespace-nowrap">
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing((e) => withoutKey(e, s.id))}
                          className="text-gray-600 hover:underline whitespace-nowrap"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-600">May use: {s.permissions.map((p) => ORG_STAFF_PERMISSION_LABELS[p]?.label ?? p).join(", ")}</p>
                  )}
                  {!!s.hodTutorIds?.length && hodFor !== s.id && (
                    <p className="text-sm text-gray-600">
                      Head of department for: {s.hodTutorIds.map((id) => tutors.find((t) => t.id === id)?.name ?? "a tutor").join(", ")}
                    </p>
                  )}
                  {hodFor === s.id && (
                    <div className="space-y-3 rounded-xl bg-gray-50 p-3">
                      <p className="text-sm font-medium">Tutors {s.firstName} oversees (Business plan and up)</p>
                      {tutors.length === 0 ? (
                        <p className="text-sm text-gray-500">You have no tutors yet.</p>
                      ) : (
                        <div className="grid gap-1.5 sm:grid-cols-2">
                          {tutors.map((t) => (
                            <label key={t.id} className="flex items-center gap-2 text-sm">
                              <input
                                type="checkbox"
                                checked={hodPick.includes(t.id)}
                                onChange={() => setHodPick((p) => (p.includes(t.id) ? p.filter((x) => x !== t.id) : [...p, t.id]))}
                                className="size-4"
                              />
                              {t.name}
                            </label>
                          ))}
                        </div>
                      )}
                      <div className="flex gap-3 text-sm">
                        <button type="button" onClick={() => void saveHod(s.id)} className="rounded-full bg-blue-600 px-4 py-1.5 font-semibold text-white hover:bg-blue-700 whitespace-nowrap">
                          Save
                        </button>
                        <button type="button" onClick={() => setHodFor(null)} className="text-gray-600 hover:underline whitespace-nowrap">
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {data.invites.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-semibold text-gray-900">Waiting to accept</h2>
          <ul className="divide-y rounded-2xl border bg-white">
            {data.invites.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                  <Mail className="size-4 shrink-0 text-gray-400" aria-hidden="true" />
                  <span className="min-w-0 flex-1 basis-40 [overflow-wrap:anywhere] sm:flex-none sm:basis-auto">{i.email}</span>
                  <span className="whitespace-nowrap text-gray-500">· until {new Date(i.expiresAt).toLocaleDateString()}</span>
                </span>
                <button type="button" onClick={() => void revoke(i.id)} className="text-red-600 hover:underline whitespace-nowrap">
                  Revoke
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
