"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Building2, Check, CheckCircle2, Loader2, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PasswordInput } from "@/components/ui/custom/password-input";
import { passwordSchema } from "@/lib/password-policy";
import { CheckOrgSlugAction, RegisterOrganizationAction } from "@/server/organization";
import { previewShare, type OrganizationKind, type OrgModuleKey, type OrgModuleMenu } from "@/types/organization";

const slugify = (v: string) =>
  v
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

function ShareCalculator({ menu }: { menu: OrgModuleMenu }) {
  const [picked, setPicked] = useState<OrgModuleKey[]>([]);
  const share = useMemo(() => previewShare(menu, picked), [menu, picked]);
  const toggle = (k: OrgModuleKey) => setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <h2 className="text-2xl font-semibold [font-family:var(--font-org-display)]">What you get, and what you keep</h2>
      <p className="mt-2 text-sm text-slate-600">
        Tick the extras to see the split. This is only an estimate - you choose your modules properly from your dashboard after approval.
      </p>

      <div className="mt-6 rounded-2xl bg-slate-50 p-5">
        <p className="font-semibold">Base package · {menu.basePercent}% to STC</p>
        <ul className="mt-3 grid gap-1.5 text-sm text-slate-600 sm:grid-cols-2">
          {menu.baseIncludes.map((b) => (
            <li key={b} className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" /> {b}
            </li>
          ))}
        </ul>
      </div>

      <fieldset className="mt-6 space-y-2" data-reveal-stagger>
        <legend className="mb-2 font-semibold">Extras</legend>
        {menu.modules.map((m) => {
          const on = picked.includes(m.key);
          return (
            <label
              key={m.key}
              className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors duration-150 ${on ? "border-[#1c2574] bg-[#1c2574]/5" : "border-slate-200 hover:border-slate-300"}`}
            >
              <input type="checkbox" checked={on} onChange={() => toggle(m.key)} className="mt-1 size-4 accent-[#1c2574]" />
              <span className="flex-1">
                <span className="flex items-center justify-between gap-3 font-medium">
                  {m.label}
                  <span className="text-sm tabular-nums text-slate-500">+{m.percent}%</span>
                </span>
                <span className="block text-sm text-slate-600">{m.description}</span>
              </span>
            </label>
          );
        })}
      </fieldset>

      <div className="mt-6 grid grid-cols-2 gap-3" aria-live="polite">
        <div className="rounded-2xl bg-[#1c2574] p-5 text-white">
          <p className="text-sm text-white/75">You keep</p>
          <p className="text-4xl font-bold tabular-nums [font-family:var(--font-org-display)]">{share.orgSharePercent}%</p>
        </div>
        <div className="rounded-2xl border border-slate-200 p-5">
          <p className="text-sm text-slate-500">STC&apos;s share</p>
          <p className="text-4xl font-bold tabular-nums [font-family:var(--font-org-display)]">{share.stcSharePercent}%</p>
        </div>
      </div>
      {share.capped && <p className="mt-3 text-sm text-slate-600">STC&apos;s share never goes above {menu.capPercent}%, however many extras you pick.</p>}
    </div>
  );
}

export default function OrgJoinForm({ menu }: { menu: OrgModuleMenu | null }) {
  const [kind, setKind] = useState<OrganizationKind>("ORGANIZATION");
  const [form, setForm] = useState({ name: "", slug: "", firstName: "", lastName: "", email: "", phone: "", country: "", description: "", password: "", confirm: "" });
  const [slugTouched, setSlugTouched] = useState(false);
  const [slugState, setSlugState] = useState<{ checking: boolean; available?: boolean; problem?: string | null }>({ checking: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [k]: value, ...(k === "name" && !slugTouched ? { slug: slugify(value) } : {}) }));
  };

  useEffect(() => {
    const slug = form.slug;
    if (slug.length < 3) {
      queueMicrotask(() => setSlugState({ checking: false }));
      return;
    }
    let cancelled = false;
    queueMicrotask(() => setSlugState({ checking: true }));
    const t = setTimeout(async () => {
      const [res] = await CheckOrgSlugAction(slug);
      if (!cancelled) setSlugState({ checking: false, available: res?.data?.available, problem: res?.data?.problem });
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [form.slug]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = kind === "INDIVIDUAL" ? "Enter the name families will see" : "Enter your organisation's name";
    if (form.slug.length < 3) e.slug = "Choose a page address of at least 3 characters";
    else if (slugState.available === false) e.slug = slugState.problem || "That address is taken";
    if (!form.firstName.trim()) e.firstName = "Enter your first name";
    if (!form.lastName.trim()) e.lastName = "Enter your last name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    if (form.phone.replace(/\D/g, "").length < 7) e.phone = "Enter a valid phone number";
    const pw = passwordSchema.safeParse(form.password);
    if (!pw.success) e.password = pw.error.issues[0]?.message ?? "Choose a stronger password";
    if (form.confirm !== form.password) e.confirm = "The passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setServerError(null);
    if (!validate()) return;
    setSubmitting(true);
    const data = { ...form, confirm: undefined };
    const [res, error] = await RegisterOrganizationAction({ ...data, kind, country: data.country || undefined, description: data.description || undefined });
    setSubmitting(false);
    if (res?.success) setDone(true);
    else setServerError(error || res?.message || "Something went wrong - please try again");
  };

  const field = (k: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={`org-${k}`}>{label}</Label>
      <Input id={`org-${k}`} value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `org-${k}-err` : undefined} {...props} />
      {errors[k] && (
        <p id={`org-${k}-err`} className="text-sm text-red-600">
          {errors[k]}
        </p>
      )}
    </div>
  );

  if (done) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm" data-reveal>
        <CheckCircle2 className="mx-auto size-12 text-emerald-600" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-semibold [font-family:var(--font-org-display)]">Thanks - you&apos;re signed up</h2>
        <p className="mt-3 text-slate-600">
          We&apos;ve emailed <strong>{form.email}</strong> a link to verify your address. Once verified you can sign in and start building your page while we review your
          application. We&apos;ll email you as soon as it&apos;s approved.
        </p>
        <Link href="/auth/login" className="mt-6 inline-flex rounded-full bg-[#1c2574] px-6 py-3 font-semibold text-white hover:bg-[#151c5a]">
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={submit} noValidate className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8 lg:col-span-7" data-reveal>
        <h2 className="text-2xl font-semibold [font-family:var(--font-org-display)]">Apply to join</h2>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">I am</legend>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ["ORGANIZATION", "An organisation", Building2],
                ["INDIVIDUAL", "An independent tutor", User],
              ] as const
            ).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                onClick={() => setKind(value)}
                aria-pressed={kind === value}
                className={`flex min-h-12 items-center gap-2 rounded-xl border px-4 py-3 text-left font-medium transition-colors duration-150 ${kind === value ? "border-[#1c2574] bg-[#1c2574]/5 text-[#1c2574]" : "border-slate-200 hover:border-slate-300"}`}
              >
                <Icon className="size-5" aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
        </fieldset>

        {field("name", kind === "INDIVIDUAL" ? "Name families will see" : "Organisation name", { autoComplete: "organization" })}

        <div className="space-y-1.5">
          <Label htmlFor="org-slug">Your page address</Label>
          <div className="flex items-center overflow-hidden rounded-md border border-input focus-within:ring-2 focus-within:ring-ring">
            <span className="bg-slate-50 px-3 py-2 text-sm text-slate-500">stctutors.com/go/</span>
            <input
              id="org-slug"
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setForm((f) => ({ ...f, slug: slugify(e.target.value) }));
              }}
              className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none"
              aria-invalid={!!errors.slug}
              aria-describedby="org-slug-status"
            />
          </div>
          <p id="org-slug-status" className="text-sm" aria-live="polite">
            {errors.slug ? (
              <span className="text-red-600">{errors.slug}</span>
            ) : slugState.checking ? (
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Loader2 className="size-3 animate-spin" aria-hidden="true" /> Checking...
              </span>
            ) : slugState.available === true ? (
              <span className="text-emerald-700">Available</span>
            ) : slugState.available === false ? (
              <span className="text-red-600">{slugState.problem}</span>
            ) : null}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {field("firstName", "Your first name", { autoComplete: "given-name" })}
          {field("lastName", "Your last name", { autoComplete: "family-name" })}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("email", "Email", { type: "email", autoComplete: "email" })}
          {field("phone", "Phone", { type: "tel", autoComplete: "tel" })}
        </div>
        {field("country", "Country (optional)", { autoComplete: "country-name" })}

        <div className="space-y-1.5">
          <Label htmlFor="org-description">Tell us about your tutoring service (optional)</Label>
          <Textarea id="org-description" rows={4} value={form.description} onChange={set("description")} maxLength={2000} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="org-password">Password</Label>
            <PasswordInput id="org-password" value={form.password} onChange={set("password")} autoComplete="new-password" aria-invalid={!!errors.password} />
            {errors.password && <p className="text-sm text-red-600">{errors.password}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="org-confirm">Confirm password</Label>
            <PasswordInput id="org-confirm" value={form.confirm} onChange={set("confirm")} autoComplete="new-password" aria-invalid={!!errors.confirm} />
            {errors.confirm && <p className="text-sm text-red-600">{errors.confirm}</p>}
          </div>
        </div>

        {serverError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D97706] px-6 py-3 font-semibold text-slate-900 transition-colors duration-200 hover:bg-[#b45309] hover:text-white disabled:opacity-60"
        >
          {submitting && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
          {submitting ? "Sending..." : "Apply to join"}
        </button>
        <p className="text-center text-sm text-slate-500">
          By applying you agree to our <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>. STC reviews every application.
        </p>
      </form>

      <div className="lg:col-span-5">{menu ? <ShareCalculator menu={menu} /> : null}</div>
    </div>
  );
}
