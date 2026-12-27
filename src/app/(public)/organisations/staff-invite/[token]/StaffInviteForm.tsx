"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/custom/password-input";
import ConsentCheckbox from "@/components/forms/consent-checkbox";
import { passwordSchema } from "@/lib/password-policy";
import { AcceptOrgStaffInviteAction, DescribeOrgStaffInviteAction } from "@/server/organization";
import { ORG_STAFF_PERMISSION_LABELS, type OrgStaffPermission } from "@/types/organization";

type Invite = { organizationName: string; email: string; firstName?: string; permissions: OrgStaffPermission[] };

// The person an organisation invited as staff sets their name and password here.
export default function StaffInviteForm({ token }: { token: string }) {
  const [invite, setInvite] = useState<Invite | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [form, setForm] = useState({ firstName: "", lastName: "", password: "", confirm: "" });
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    queueMicrotask(async () => {
      const [res, err] = await DescribeOrgStaffInviteAction(token);
      if (res?.success && res.data) {
        setInvite(res.data);
        setForm((f) => ({ ...f, firstName: res.data?.firstName ?? "" }));
      } else setProblem(err || res?.message || "This invitation link cannot be used");
    });
  }, [token]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.firstName.trim()) next.firstName = "Enter your first name";
    if (!form.lastName.trim()) next.lastName = "Enter your last name";
    const pw = passwordSchema.safeParse(form.password);
    if (!pw.success) next.password = pw.error.issues[0]?.message ?? "Choose a stronger password";
    if (form.confirm !== form.password) next.confirm = "The passwords do not match";
    if (!terms) next.terms = "Please tick the box to agree";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    const [res, err] = await AcceptOrgStaffInviteAction(token, { firstName: form.firstName.trim(), lastName: form.lastName.trim(), password: form.password });
    setBusy(false);
    if (res?.success) setDone(true);
    else setProblem(err || res?.message || "Could not create your account");
  };

  if (done) {
    return (
      <div className="rounded-3xl border border-stc-border bg-white p-10 text-center">
        <CheckCircle2 className="mx-auto size-12 text-emerald-600" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-semibold text-stc-ink">Your account is ready</h2>
        <p className="mt-2 text-stc-muted">Sign in with {invite?.email} and the password you just chose.</p>
        <Link href="/auth/login" className="mt-6 inline-flex rounded-full bg-stc-royal px-6 py-3 font-semibold text-white hover:bg-stc-royal-hover whitespace-nowrap">
          Go to sign in
        </Link>
      </div>
    );
  }
  if (!invite) {
    return problem ? (
      <p role="alert" className="rounded-2xl bg-red-50 p-6 text-red-700">
        {problem}
      </p>
    ) : (
      <Loader2 className="mx-auto size-8 animate-spin text-stc-muted" aria-label="Loading" />
    );
  }

  const field = (k: "firstName" | "lastName", label: string) => (
    <div className="space-y-1.5">
      <Label htmlFor={`si-${k}`}>{label}</Label>
      <Input id={`si-${k}`} value={form[k]} maxLength={60} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} aria-invalid={!!errors[k]} />
      {errors[k] && <p className="text-sm font-medium text-red-700">{errors[k]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-5 rounded-3xl border border-stc-border bg-white p-6 md:p-8">
      <div>
        <h2 className="text-2xl font-semibold text-stc-ink">Join {invite.organizationName}</h2>
        <p className="mt-1 text-sm text-stc-muted">
          Your sign-in email is <strong>{invite.email}</strong>. You will be able to use: {invite.permissions.map((p) => ORG_STAFF_PERMISSION_LABELS[p]?.label ?? p).join(", ")}.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("firstName", "First name")}
        {field("lastName", "Last name")}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="si-password">Password</Label>
          <PasswordInput id="si-password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} autoComplete="new-password" />
          {errors.password && <p className="text-sm font-medium text-red-700">{errors.password}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="si-confirm">Confirm password</Label>
          <PasswordInput id="si-confirm" value={form.confirm} onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))} autoComplete="new-password" />
          {errors.confirm && <p className="text-sm font-medium text-red-700">{errors.confirm}</p>}
        </div>
      </div>
      <ConsentCheckbox kind="terms" checked={terms} onChange={setTerms} error={errors.terms} />
      {problem && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {problem}
        </p>
      )}
      <button type="submit" disabled={busy} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-stc-royal px-6 py-3 font-semibold text-white hover:bg-stc-royal-hover disabled:opacity-60 whitespace-nowrap">
        {busy && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
        Create my account
      </button>
    </form>
  );
}
