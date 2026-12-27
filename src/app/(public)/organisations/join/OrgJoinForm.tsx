"use client";

import ConsentCheckbox from "@/components/forms/consent-checkbox";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Check, CheckCircle2, Loader2, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CountrySelect } from "@/components/ui/country-select";
import { PasswordInput } from "@/components/ui/custom/password-input";
import { passwordSchema } from "@/lib/password-policy";
import { RegisterOrganizationAction } from "@/server/organization";
import { CheckOrgSlugAction, GetOrgPlanCatalogueAction } from "@/reads/organization";
import type { OrganizationKind, OrgPlanBilling, OrgPlanCatalogue, OrgPlanKey, RevenueShareRates } from "@/types/organization";

const slugify = (v: string) =>
  v
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

// New organisations join on revenue share, at the rates Super Admin set (passed in from the page).
const INCLUDED = [
  "Your page at /o/your-name",
  "LMS, dashboards and scheduling",
  "Payments in many currencies",
  "Monthly statements",
  "Full contact details of your own families",
  "Tutor vetting by STC",
  "Joint certificates with STC",
  "Standard support",
];

function RevenueShareCard({ rates, vat }: { rates: RevenueShareRates; vat: number }) {
  const RATES = { ownNgn: rates.ownNgnPercent, ownOther: rates.ownOtherPercent, stcReferred: rates.stcReferredPercent, minimumNgn: rates.minimumFeeNgn, vat };
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <h2 className="text-2xl font-semibold [font-family:var(--font-org-display)]">What you get, and what you keep</h2>
      <p className="mt-2 text-sm text-slate-600">No sign-up fee and nothing to pay upfront. STC keeps a share of each payment, depending on who found the family and the currency they pay in.</p>

      <div className="mt-6 grid gap-3 min-[420px]:grid-cols-2">
        <div className="rounded-2xl bg-stc-royal p-5 text-white">
          <p className="text-sm text-white/75">Your own families</p>
          <p className="text-4xl font-bold tabular-nums [font-family:var(--font-org-display)]">
            {100 - RATES.ownOther}-{100 - RATES.ownNgn}%
          </p>
          <p className="mt-1 text-xs text-white/75">yours, depending on the currency</p>
        </div>
        <div className="rounded-2xl border border-slate-200 p-5">
          <p className="text-sm text-slate-500">Families STC refers</p>
          <p className="text-4xl font-bold tabular-nums [font-family:var(--font-org-display)]">{100 - RATES.stcReferred}%</p>
          <p className="mt-1 text-xs text-slate-500">yours</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-slate-600">
        Your own families are the ones who join from your page or link. STC&apos;s share covers card and conversion fees, has a small minimum on each payment, and has {RATES.vat}% VAT added.
      </p>

      <div className="mt-6 rounded-2xl bg-slate-50 p-5">
        <p className="font-semibold">Included</p>
        <ul className="mt-3 grid gap-1.5 text-sm text-slate-600 sm:grid-cols-2">
          {INCLUDED.map((b) => (
            <li key={b} className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" /> {b}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-500">STC tutors, recordings and proctored exams are included at no extra cost. Classes on your own meeting links are free; STC&apos;s in-app classroom, where offered, is charged per participant-minute.</p>
        <p className="mt-2 text-xs text-slate-500">Prefer a fixed fee? Choose a monthly plan in the form - it is priced in your currency.</p>
      </div>
    </div>
  );
}

export default function OrgJoinForm({ rates, vat }: { rates: RevenueShareRates; vat: number }) {
  const [kind, setKind] = useState<OrganizationKind>("ORGANIZATION");
  const [form, setForm] = useState({ name: "", slug: "", firstName: "", lastName: "", email: "", phone: "", country: "", description: "", password: "", confirm: "" });
  const [slugTouched, setSlugTouched] = useState(false);
  const [slugState, setSlugState] = useState<{ checking: boolean; available?: boolean; problem?: string | null }>({ checking: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [termsAccepted, setTermsAccepted] = useState(false);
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
    if (!form.country) e.country = "Choose your country";
    const pw = passwordSchema.safeParse(form.password);
    if (!pw.success) e.password = pw.error.issues[0]?.message ?? "Choose a stronger password";
    if (form.confirm !== form.password) e.confirm = "The passwords do not match";
    if (!termsAccepted) e.terms = "Please tick the box to agree before applying";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // How they want to pay STC: revenue share, or a monthly plan priced for their country (invoiced once STC approves them).
  const [plan, setPlan] = useState<OrgPlanKey | "">("");
  const [billing, setBilling] = useState<OrgPlanBilling>("MONTHLY");
  const [catalogue, setCatalogue] = useState<OrgPlanCatalogue | null>(null);
  const [pricedFor, setPricedFor] = useState<string | null>(null);
  const loadPlans = async (country: string) => {
    const key = country.trim().toLowerCase();
    if (pricedFor === key) return;
    setPricedFor(key);
    const [res] = await GetOrgPlanCatalogueAction(country.trim() || undefined);
    if (res?.data) setCatalogue(res.data);
  };
  useEffect(() => {
    queueMicrotask(() => void loadPlans(""));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const priceWords = (monthly: number | null, annual: number | null) => {
    const n = billing === "ANNUAL" ? annual : monthly;
    if (n === null || !catalogue) return "";
    return ` - ${catalogue.currency} ${n.toLocaleString()} ${billing === "ANNUAL" ? "a year" : "a month"}`;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setServerError(null);
    if (!validate()) return;
    setSubmitting(true);
    const data = { ...form, confirm: undefined };
    const [res, error] = await RegisterOrganizationAction({
      ...data,
      kind,
      country: data.country || undefined,
      description: data.description || undefined,
      ...(plan ? { plan, billing } : {}),
    });
    setSubmitting(false);
    if (res?.success) setDone(true);
    else setServerError(error || res?.message || "Something went wrong - please try again");
  };

  const field = (k: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={`org-${k}`}>{label}</Label>
      <Input id={`org-${k}`} value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `org-${k}-err` : undefined} {...props} />
      {errors[k] && (
        <p id={`org-${k}-err`} className="text-sm font-medium text-red-700">
          {errors[k]}
        </p>
      )}
    </div>
  );

  if (done) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <CheckCircle2 className="mx-auto size-12 text-emerald-600" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-semibold [font-family:var(--font-org-display)]">Thanks - you&apos;re signed up</h2>
        <p className="mt-3 text-slate-600">
          We&apos;ve emailed <strong>{form.email}</strong> a link to verify your address. Once verified you can sign in and start building your page while we review your
          application. We&apos;ll email you as soon as it&apos;s approved.
        </p>
        <Link href="/auth/login" className="mt-6 inline-flex rounded-full bg-stc-royal px-6 py-3 font-semibold text-white hover:bg-blue-700 whitespace-nowrap">
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={submit} noValidate className="min-w-0 space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8 lg:col-span-7">
        <h2 className="text-2xl font-semibold [font-family:var(--font-org-display)]">Apply to join</h2>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">I am</legend>
          <div className="grid gap-3 min-[420px]:grid-cols-2">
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
                className={`flex min-h-12 items-center gap-2 rounded-xl border px-4 py-3 text-left font-medium transition-colors duration-150 ${kind === value ? "border-stc-royal bg-stc-royal/5 text-stc-ink" : "border-slate-200 hover:border-slate-300"}`}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
        </fieldset>

        {field("name", kind === "INDIVIDUAL" ? "Name families will see" : "Organisation name", { autoComplete: "organization" })}

        <div className="space-y-1.5">
          <Label htmlFor="org-slug">Your page address</Label>
          <div className="flex items-center overflow-hidden rounded-md border border-input focus-within:ring-2 focus-within:ring-ring">
            <span className="bg-slate-50 px-3 py-2 text-sm text-slate-500">stctutors.com/o/</span>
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
              <span className="font-medium text-red-700">{errors.slug}</span>
            ) : slugState.checking ? (
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Loader2 className="size-3 animate-spin" aria-hidden="true" /> Checking...
              </span>
            ) : slugState.available === true ? (
              <span className="text-emerald-700">Available</span>
            ) : slugState.available === false ? (
              <span className="font-medium text-red-700">{slugState.problem}</span>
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
        <div className="space-y-1.5">
          <Label>Country</Label>
          <CountrySelect
            value={form.country}
            onChange={(name) => {
              setForm((f) => ({ ...f, country: name }));
              void loadPlans(name);
            }}
          />
          {errors.country ? <p className="text-sm font-medium text-red-700">{errors.country}</p> : <p className="text-xs text-slate-500">Plan prices are shown in your country&apos;s currency where STC has set one.</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="org-plan">How you want to pay STC</Label>
          <select id="org-plan" value={plan} onChange={(e) => setPlan(e.target.value as OrgPlanKey | "")} className="min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm">
            <option value="">Revenue share - no fixed fee</option>
            {catalogue?.plans
              .filter((p) => p.key !== "ENTERPRISE" && p.monthly !== null)
              .map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label} plan{priceWords(p.monthly, p.annual)} + VAT
                </option>
              ))}
          </select>
          {plan && (
            <div className="flex flex-wrap gap-4 text-sm">
              {(["MONTHLY", "ANNUAL"] as OrgPlanBilling[]).map((b) => (
                <label key={b} className="flex items-center gap-2">
                  <input type="radio" name="org-billing" checked={billing === b} onChange={() => setBilling(b)} className="accent-stc-royal" />
                  {b === "MONTHLY" ? "Pay monthly" : `Pay yearly (${catalogue?.annualMonths ?? 10} months for 12)`}
                </label>
              ))}
            </div>
          )}
          <p className="text-xs text-slate-500">
            {plan ? "Your first invoice is sent once STC approves you; the plan starts the day you pay it. Until then you are on revenue share." : "You can move to a monthly plan any time from your dashboard."} Enterprise is agreed with STC.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="org-description">Tell us about your tutoring service (optional)</Label>
          <Textarea id="org-description" rows={4} value={form.description} onChange={set("description")} maxLength={2000} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="org-password">Password</Label>
            <PasswordInput id="org-password" value={form.password} onChange={set("password")} autoComplete="new-password" aria-invalid={!!errors.password} aria-describedby={errors.password ? "org-password-err" : undefined} />
            {errors.password && <p id="org-password-err" className="text-sm font-medium text-red-700">{errors.password}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="org-confirm">Confirm password</Label>
            <PasswordInput id="org-confirm" value={form.confirm} onChange={set("confirm")} autoComplete="new-password" aria-invalid={!!errors.confirm} aria-describedby={errors.confirm ? "org-confirm-err" : undefined} />
            {errors.confirm && <p id="org-confirm-err" className="text-sm font-medium text-red-700">{errors.confirm}</p>}
          </div>
        </div>

        <ConsentCheckbox kind="terms" checked={termsAccepted} onChange={setTermsAccepted} error={errors.terms} />

        {serverError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-stc-royal px-6 py-3 font-semibold text-white transition-colors duration-200 hover:bg-stc-royal-hover disabled:opacity-60"
        >
          {submitting && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
          {submitting ? "Sending..." : "Apply to join"}
        </button>
        <p className="text-center text-sm text-slate-600">STC reviews every application.</p>
      </form>

      <div className="lg:col-span-5"><RevenueShareCard rates={rates} vat={vat} /></div>
    </div>
  );
}
