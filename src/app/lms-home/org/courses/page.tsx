"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Archive, BookOpen, Clock, Loader2, Pencil, Plus, Send, Trash2, Undo2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CountrySelect } from "@/components/ui/country-select";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import CurriculumDrilldown from "@/components/curriculum-drilldown";
import { GetServicesAction } from "@/reads/service-catalog";
import { GetTaxonomyOptionsAction } from "@/reads/taxonomy-option";
import { TaxonomyOptionKind, type ITaxonomyOption } from "@/types/service-catalog";
import {
  ArchiveOrgCourseAction,
  CreateOrgCourseAction,
  SubmitOrgCourseAction,
  UpdateOrgCourseAction,
  WithdrawOrgCourseRevisionAction,
} from "@/server/organization";
import { GetOrgCoursesAction, GetMyOrganizationAction, GetOrgPlanCatalogueAction, GetOrgTutorsAction } from "@/reads/organization";
import { CURRENCIES } from "@/types/service-pricing";
import { currencyForCountry } from "@/lib/display-currency";
import type { CurriculumNode } from "@/types/curriculum";
import type { IService } from "@/types/service-catalog";
import type { OrgCourse, OrgCourseDeliveryMode, OrgCourseFields, OrgCourseStatus, OrgTutorRow } from "@/types/organization";

const STATUS: Record<OrgCourseStatus, { label: string; tone: string }> = {
  DRAFT: { label: "Draft", tone: "bg-gray-100 text-gray-700" },
  PENDING_REVIEW: { label: "With STC for review", tone: "bg-amber-50 text-amber-800" },
  RECOMMENDED: { label: "With STC for review", tone: "bg-amber-50 text-amber-800" },
  PUBLISHED: { label: "Live for your families", tone: "bg-emerald-50 text-emerald-800" },
  ARCHIVED: { label: "Archived", tone: "bg-gray-100 text-gray-500" },
};

const tutorIdOf = (t: OrgCourse["tutor"]) => (typeof t === "string" ? t : t?.id ?? t?._id ?? "");
const tutorName = (t: OrgCourse["tutor"]) => (t && typeof t === "object" ? `${t.firstName ?? ""} ${t.lastName ?? ""}`.trim() : "");
const toLines = (v?: string[]) => (v ?? []).join("\n");
const fromLines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);
const money = (n: number, currency = "NGN") => {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(n || 0));
  } catch {
    return `${currency} ${Number(n || 0).toLocaleString()}`;
  }
};

type PriceRow = { country: string; currency: string; amount: string };

interface FormState {
  title: string;
  subtitle: string;
  description: string;
  placement: "SERVICE" | "OWN";
  serviceType: string;
  taxonomyNodeId: string | null;
  subjectLabel: string;
  category: string;
  language: string;
  price: string;
  currency: string;
  countryPrices: PriceRow[];
  capacity: string;
  defaultDeliveryMode: OrgCourseDeliveryMode;
  certificate: boolean;
  outline: string;
  outcomes: string;
  audience: string;
  requirements: string;
  tutorId: string;
}

function formFrom(c?: OrgCourse, defaultCurrency = "NGN"): FormState {
  return {
    title: c?.title ?? "",
    subtitle: c?.subtitle ?? "",
    description: c?.description ?? "",
    placement: c && !c.serviceType ? "OWN" : "SERVICE",
    serviceType: c?.serviceType ?? "",
    taxonomyNodeId: c?.taxonomyNodeId ?? null,
    subjectLabel: c?.taxonomyNodeId ? "Already chosen - pick again below to change it" : "",
    category: c?.category ?? "",
    language: c?.language ?? "English",
    price: c ? String(c.price ?? 0) : "",
    currency: c?.currency ?? defaultCurrency,
    countryPrices: (c?.countryPrices ?? []).map((p) => ({ country: p.country, currency: p.currency, amount: String(p.amount) })),
    capacity: c?.capacity ? String(c.capacity) : "",
    // Meeting links by default: the in-app classroom is billed per participant-minute and only offered once STC prices it.
    defaultDeliveryMode: c?.defaultDeliveryMode ?? "EXTERNAL",
    certificate: !!c?.certificateOnCompletion,
    outline: (c?.curriculumOutline ?? []).map((l) => l.title).join("\n"),
    outcomes: toLines(c?.learningOutcomes),
    audience: toLines(c?.targetAudience),
    requirements: toLines(c?.requirements),
    tutorId: c ? tutorIdOf(c.tutor) : "",
  };
}

function CourseForm({ course, services, tutors, defaultCurrency, onClose, onSaved }: { course?: OrgCourse; services: IService[]; tutors: OrgTutorRow[]; defaultCurrency: string; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState<FormState>(() => formFrom(course, defaultCurrency));
  const [subjects, setSubjects] = useState<CurriculumNode[]>([]);
  // The platform's language list (Taxonomy > Language), the same one registration and profiles use.
  const [languages, setLanguages] = useState<ITaxonomyOption[]>([]);
  useEffect(() => {
    GetTaxonomyOptionsAction(TaxonomyOptionKind.LANGUAGE).then(([res]) => setLanguages(res?.data ?? []));
  }, []);
  // Whether STC's in-app classroom is offered to organisations, and its price per participant-minute.
  const [inApp, setInApp] = useState<{ offered: boolean; price: number | null; currency: string } | null>(null);
  useEffect(() => {
    GetOrgPlanCatalogueAction().then(([res]) => {
      const c = res?.data;
      setInApp(c ? { offered: !!c.inAppOffered, price: c.inAppPerParticipantMinute ?? null, currency: c.currency } : { offered: false, price: null, currency: "" });
    });
  }, []);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((prev) => ({ ...prev, [k]: v }));
  const live = course?.status === "PUBLISHED";
  const service = services.find((s) => s.slug === f.serviceType);
  const readyTutors = tutors.filter((t) => t.ready);

  const save = async () => {
    if (!f.title.trim() || !f.description.trim()) return ToastError("Give the course a title and a description");
    if (f.placement === "SERVICE" && !f.serviceType) return ToastError("Choose an STC service, or switch to your own category");
    if (f.placement === "OWN" && !f.category.trim()) return ToastError("Type your category");
    if (f.price === "" || Number(f.price) < 0) return ToastError("Set a standard price (0 for free)");
    const incomplete = f.countryPrices.find((p) => !p.country || p.amount === "");
    if (incomplete) return ToastError("Finish or remove the empty country price");

    const data: Partial<OrgCourseFields> & { tutorId?: string | null } = {
      title: f.title.trim(),
      subtitle: f.subtitle.trim(),
      description: f.description.trim(),
      ...(f.placement === "SERVICE"
        ? { serviceType: f.serviceType, taxonomyNodeId: f.taxonomyNodeId, category: "" }
        : { serviceType: null, taxonomyNodeId: null, category: f.category.trim() }),
      language: f.language.trim() || "English",
      price: Number(f.price),
      currency: f.currency,
      countryPrices: f.countryPrices.map((p) => ({ country: p.country, currency: p.currency, amount: Number(p.amount) })),
      capacity: f.capacity ? Number(f.capacity) : null,
      defaultDeliveryMode: f.defaultDeliveryMode,
      certificateOnCompletion: f.certificate,
      curriculumOutline: fromLines(f.outline).map((title) => ({ title })),
      learningOutcomes: fromLines(f.outcomes),
      targetAudience: fromLines(f.audience),
      requirements: fromLines(f.requirements),
    };
    if (!course || f.tutorId !== tutorIdOf(course.tutor)) data.tutorId = f.tutorId || null;

    setBusy(true);
    const [res, err] = course ? await UpdateOrgCourseAction(course.id, data) : await CreateOrgCourseAction(data);
    setBusy(false);
    if (res?.success) {
      ToastSuccess(live ? "Changes sent to STC - the live course stays as it is until they're approved" : res.message || "Saved");
      onSaved();
    } else ToastError(err || res?.message || "Could not save");
  };

  return (
    <div className="space-y-5 rounded-2xl border bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-semibold text-gray-900">{course ? `Edit "${course.title}"` : "New course"}</h2>
        <button type="button" onClick={onClose} className="rounded-md p-1 text-gray-500 hover:bg-gray-100" aria-label="Close the form">
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      {live && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          This course is live. Changes to its content or prices go to STC for review, and families keep seeing the current version until they are approved. Changing the tutor applies straight away.
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="oc-title">Title</Label>
          <Input id="oc-title" value={f.title} maxLength={120} onChange={(e) => set("title", e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="oc-subtitle">Short line under the title (optional)</Label>
          <Input id="oc-subtitle" value={f.subtitle} maxLength={200} onChange={(e) => set("subtitle", e.target.value)} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="oc-desc">Description</Label>
          <Textarea id="oc-desc" rows={5} value={f.description} maxLength={5000} onChange={(e) => set("description", e.target.value)} />
        </div>
      </section>

      <fieldset className="space-y-3 rounded-xl border p-4">
        <legend className="px-1 text-sm font-semibold text-gray-900">Where it sits</legend>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="radio" name="placement" checked={f.placement === "SERVICE"} onChange={() => set("placement", "SERVICE")} /> Under one of STC&apos;s services
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name="placement" checked={f.placement === "OWN"} onChange={() => set("placement", "OWN")} /> In my own category
          </label>
        </div>
        {f.placement === "SERVICE" ? (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="oc-service">Service</Label>
              <select
                id="oc-service"
                className="w-full rounded-md border px-3 py-2 text-sm"
                value={f.serviceType}
                onChange={(e) => {
                  setF((prev) => ({ ...prev, serviceType: e.target.value, taxonomyNodeId: null, subjectLabel: "" }));
                  setSubjects([]);
                }}
              >
                <option value="">Choose a service...</option>
                {services.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.serviceName}
                  </option>
                ))}
              </select>
            </div>
            {service && service.taxonomyStages.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Optionally pin it to one subject in that service&apos;s curriculum.</p>
                <CurriculumDrilldown key={service.slug} serviceType={service.slug} onSubjectsResolved={(list) => setSubjects(list)} />
                {subjects.length > 0 && (
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Subject">
                    {subjects.map((s) => (
                      <label key={s.id} className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${f.taxonomyNodeId === s.id ? "border-blue-600 bg-blue-600 text-white" : "hover:bg-gray-50"}`}>
                        <input type="radio" className="sr-only" name="subject" checked={f.taxonomyNodeId === s.id} onChange={() => setF((prev) => ({ ...prev, taxonomyNodeId: s.id, subjectLabel: s.name }))} />
                        {s.name}
                      </label>
                    ))}
                  </div>
                )}
                {f.taxonomyNodeId && (
                  <p className="flex items-center gap-2 text-sm text-gray-700">
                    Subject: <span className="font-medium">{f.subjectLabel || "chosen"}</span>
                    <button type="button" className="text-xs text-red-600 hover:underline whitespace-nowrap" onClick={() => setF((prev) => ({ ...prev, taxonomyNodeId: null, subjectLabel: "" }))}>
                      Clear
                    </button>
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-1.5">
            <Label htmlFor="oc-cat">Your category</Label>
            <Input id="oc-cat" placeholder="e.g. Robotics club, Quran memorisation, Piano" value={f.category} maxLength={80} onChange={(e) => set("category", e.target.value)} />
          </div>
        )}
      </fieldset>

      <fieldset className="space-y-3 rounded-xl border p-4">
        <legend className="px-1 text-sm font-semibold text-gray-900">Price</legend>
        <div className="flex flex-wrap items-end gap-2">
          <div className="space-y-1.5">
            <Label htmlFor="oc-price">Standard price (everyone not listed below)</Label>
            <Input id="oc-price" type="number" min={0} className="w-40" value={f.price} onChange={(e) => set("price", e.target.value)} />
          </div>
          <select aria-label="Currency of the standard price" className="rounded-md border px-2 py-2 text-sm" value={f.currency} onChange={(e) => set("currency", e.target.value)}>
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <p className="text-sm text-gray-600">Families living in a country you list here pay that price, in that currency, instead.</p>
        {f.countryPrices.map((row, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2">
            <div className="min-w-[12rem] flex-1">
              <CountrySelect
                value={row.country}
                onChange={(country) =>
                  setF((prev) => ({
                    ...prev,
                    countryPrices: prev.countryPrices.map((r, idx) => (idx === i ? { ...r, country, currency: currencyForCountry(country) ?? r.currency } : r)),
                  }))
                }
              />
            </div>
            <select
              aria-label="Currency"
              className="rounded-md border px-2 py-2 text-sm"
              value={row.currency}
              onChange={(e) => setF((prev) => ({ ...prev, countryPrices: prev.countryPrices.map((r, idx) => (idx === i ? { ...r, currency: e.target.value } : r)) }))}
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <Input
              aria-label="Amount"
              type="number"
              min={0}
              className="w-32"
              value={row.amount}
              onChange={(e) => setF((prev) => ({ ...prev, countryPrices: prev.countryPrices.map((r, idx) => (idx === i ? { ...r, amount: e.target.value } : r)) }))}
            />
            <button type="button" aria-label="Remove this country price" className="rounded-md p-2 text-red-600 hover:bg-red-50" onClick={() => setF((prev) => ({ ...prev, countryPrices: prev.countryPrices.filter((_, idx) => idx !== i) }))}>
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </div>
        ))}
        <button type="button" className="text-sm font-medium text-blue-600 hover:underline" onClick={() => set("countryPrices", [...f.countryPrices, { country: "", currency: "USD", amount: "" }])}>
          + Add a country price
        </button>
      </fieldset>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="oc-tutor">Taught by</Label>
          <select id="oc-tutor" className="w-full rounded-md border px-3 py-2 text-sm" value={f.tutorId} onChange={(e) => set("tutorId", e.target.value)}>
            <option value="">Choose later</option>
            {readyTutors.map((t) => (
              <option key={t.id} value={t.id}>
                {t.firstName} {t.lastName}
              </option>
            ))}
          </select>
          {readyTutors.length === 0 && <p className="text-xs text-gray-500">None of your tutors is approved yet - see Tutors.</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="oc-mode">Live classes run</Label>
          <select id="oc-mode" className="w-full rounded-md border px-3 py-2 text-sm" value={f.defaultDeliveryMode} onChange={(e) => set("defaultDeliveryMode", e.target.value as OrgCourseDeliveryMode)}>
            <option value="EXTERNAL">On a meeting link (Zoom, Meet, Teams) - free</option>
            <option value="LIVEKIT" disabled={!inApp?.offered && f.defaultDeliveryMode !== "LIVEKIT"}>
              In STC&apos;s in-app classroom{inApp?.offered ? " - charged per participant-minute" : " (not available yet)"}
            </option>
          </select>
          <p className="text-xs text-gray-500">
            {inApp?.offered
              ? `The in-app classroom costs ${inApp.price !== null ? `${inApp.currency} ${inApp.price}` : "STC's price"} per participant-minute (everyone in the class, tutor included), invoiced monthly. Meeting links cost nothing - you add them in Allocations.`
              : "STC's in-app classroom isn't offered to organisations yet. Add your meeting links in Allocations once a family confirms."}
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="oc-cap">Class size (optional)</Label>
          <Input id="oc-cap" type="number" min={1} value={f.capacity} onChange={(e) => set("capacity", e.target.value)} />
        </div>
        <label className="flex items-start gap-3 rounded-lg border p-3 text-sm sm:col-span-2">
          <input type="checkbox" checked={f.certificate} onChange={(e) => set("certificate", e.target.checked)} className="mt-0.5 size-4" />
          <span>
            <span className="font-medium">Gives a certificate of completion</span>
            <span className="block text-gray-500">You or your tutor issue it to each learner who finishes (Certificates in your menu). It names your organisation, and carries your logo with co-branded certificates.</span>
          </span>
        </label>
        <div className="space-y-1.5">
          <Label htmlFor="oc-lang">Language</Label>
          <select id="oc-lang" className="w-full rounded-md border px-3 py-2 text-sm" value={f.language} onChange={(e) => set("language", e.target.value)}>
            {languages.length === 0 && <option value={f.language}>{f.language || "Loading languages..."}</option>}
            {f.language && languages.length > 0 && !languages.some((l) => l.value === f.language) && <option value={f.language}>{f.language} (not on the list - choose again)</option>}
            {languages.map((l) => (
              <option key={l.id} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {(
          [
            ["outline", "Lessons, one per line"],
            ["outcomes", "What learners will be able to do, one per line"],
            ["audience", "Who it's for, one per line"],
            ["requirements", "What they need beforehand, one per line"],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className="space-y-1.5">
            <Label htmlFor={`oc-${key}`}>{label}</Label>
            <Textarea id={`oc-${key}`} rows={4} value={f[key]} onChange={(e) => set(key, e.target.value)} />
          </div>
        ))}
      </section>

      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={save} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap">
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {live ? "Send changes to STC" : course ? "Save" : "Save as draft"}
        </button>
        <button type="button" onClick={onClose} className="min-h-10 rounded-full border px-5 py-2 text-sm font-semibold hover:bg-gray-50 whitespace-nowrap">
          Cancel
        </button>
      </div>
    </div>
  );
}

function CourseCard({ c, onEdit, onChanged }: { c: OrgCourse; onEdit: () => void; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => ReturnType<typeof SubmitOrgCourseAction>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    const [res, err] = await fn();
    setBusy(false);
    if (res?.success) {
      ToastSuccess(res.message || "Done");
      onChanged();
    } else ToastError(err || res?.message || "Something went wrong");
  };
  const status = STATUS[c.status];
  const extra = (c.countryPrices ?? []).length;

  return (
    <div className="space-y-3 rounded-2xl border bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-gray-900">{c.title}</p>
          <p className="text-sm text-gray-500">
            {c.category} · {money(c.price, c.currency)}
            {extra > 0 && ` + ${extra} country price${extra === 1 ? "" : "s"}`} · {tutorName(c.tutor) || "No tutor yet"}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-xs ${status.tone} whitespace-nowrap shrink-0`}>{status.label}</span>
      </div>
      {c.status === "DRAFT" && c.rejectionReason && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">STC sent it back: {c.rejectionReason}</p>}
      {c.pendingRevision && (
        <p className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          <Clock className="size-4 shrink-0" aria-hidden="true" /> Changes sent {new Date(c.pendingRevision.submittedAt).toLocaleDateString()} are waiting for STC. Families still see the current version.
        </p>
      )}
      {c.status !== "ARCHIVED" && (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} onClick={onEdit} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50 whitespace-nowrap">
            <Pencil className="size-4" aria-hidden="true" /> Edit
          </button>
          {c.status === "DRAFT" && (
            <button type="button" disabled={busy} onClick={() => run(() => SubmitOrgCourseAction(c.id))} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap">
              <Send className="size-4" aria-hidden="true" /> Send to STC for review
            </button>
          )}
          {c.pendingRevision && (
            <button type="button" disabled={busy} onClick={() => run(() => WithdrawOrgCourseRevisionAction(c.id))} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50 whitespace-nowrap">
              <Undo2 className="size-4" aria-hidden="true" /> Withdraw changes
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => run(() => ArchiveOrgCourseAction(c.id), `Archive "${c.title}"? Families can no longer buy it. Learners already enrolled keep their classes.`)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-50 whitespace-nowrap"
          >
            <Archive className="size-4" aria-hidden="true" /> Archive
          </button>
        </div>
      )}
    </div>
  );
}

export default function OrgCoursesPage() {
  const [courses, setCourses] = useState<OrgCourse[] | null>(null);
  const [services, setServices] = useState<IService[]>([]);
  const [tutors, setTutors] = useState<OrgTutorRow[]>([]);
  const [editing, setEditing] = useState<OrgCourse | "new" | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [defaultCurrency, setDefaultCurrency] = useState("NGN");

  const load = useCallback(async () => {
    const [res, err] = await GetOrgCoursesAction();
    if (res?.success) setCourses(res.data ?? []);
    else {
      setCourses([]);
      ToastError(err || res?.message || "Could not load your courses");
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => void load());
    GetServicesAction().then(([res]) => setServices(res?.data ?? []));
    GetOrgTutorsAction().then(([res]) => setTutors(res?.data?.tutors ?? []));
    // New courses start in the organisation's own currency.
    GetMyOrganizationAction().then(([res]) => {
      const country = res?.data?.organization?.country;
      const c = country ? currencyForCountry(country) : undefined;
      if (c && (CURRENCIES as readonly string[]).includes(c)) setDefaultCurrency(c);
    });
  }, [load]);

  const visible = useMemo(() => (courses ?? []).filter((c) => showArchived || c.status !== "ARCHIVED"), [courses, showArchived]);
  const archivedCount = (courses ?? []).filter((c) => c.status === "ARCHIVED").length;

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Courses</h1>
          <p className="mt-1 max-w-2xl text-sm text-gray-600">
            Create the courses your tutors teach and set their prices. STC checks each course before your families can buy it, and checks changes to a live course too. Your courses are only offered to your own families.
          </p>
        </div>
        {editing === null && (
          <button type="button" onClick={() => setEditing("new")} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 whitespace-nowrap">
            <Plus className="size-4" aria-hidden="true" /> New course
          </button>
        )}
      </div>

      {editing !== null && (
        <CourseForm
          key={editing === "new" ? "new" : editing.id}
          course={editing === "new" ? undefined : editing}
          services={services}
          tutors={tutors}
          defaultCurrency={defaultCurrency}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}

      {courses === null ? (
        <p className="flex items-center gap-2 text-sm text-gray-500">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Loading...
        </p>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-white p-8 text-center text-sm text-gray-600">
          <BookOpen className="mx-auto mb-2 size-6 text-gray-400" aria-hidden="true" />
          No courses yet. Create one, choose which of your tutors teaches it, then send it to STC for review.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((c) => (
            <CourseCard key={c.id} c={c} onEdit={() => setEditing(c)} onChanged={load} />
          ))}
        </div>
      )}
      {archivedCount > 0 && (
        <button type="button" onClick={() => setShowArchived((v) => !v)} className="text-sm text-gray-600 hover:underline">
          {showArchived ? "Hide archived courses" : `Show ${archivedCount} archived`}
        </button>
      )}
    </div>
  );
}
