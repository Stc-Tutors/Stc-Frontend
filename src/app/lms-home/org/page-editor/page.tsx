"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, ImagePlus, Loader2, Palette, Plus, Send, Trash2, Undo2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import { uploadToCloudinary } from "@/lib/cloudinary-upload";
import { SubmitOrgContentAction, WithdrawOrgChangeAction } from "@/server/organization";
import { useMyOrganization } from "@/components/org/useMyOrganization";
import OrgStatusBanner from "@/components/org/OrgStatusBanner";
import OrgStorefront from "@/components/org/OrgStorefront";
import { CONTENT_LABELS, changedFields } from "@/components/org/content-fields";
import { HEADING_FONTS } from "@/components/org/fonts";
import { useUser } from "@/contexts/user-context";
import { isOrgOwner } from "@/components/org/org-access";
import type { OrgCornerStyle, OrgFaq, OrgLandingContent, OrgLandingItem, OrgTestimonial } from "@/types/organization";

const CORNER_OPTIONS: { key: OrgCornerStyle; label: string; shape: string }[] = [
  { key: "ROUNDED", label: "Rounded", shape: "rounded-full" },
  { key: "SOFT", label: "Soft", shape: "rounded-lg" },
  { key: "SQUARE", label: "Square", shape: "rounded-sm" },
];

// Shown wherever branding is edited or previewed while the organisation does not have the module: what it has set is kept,
// but visitors, families and emails see STC's look until the module is added.
function BrandingModuleNotice({ owner }: { owner: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <span className="flex items-start gap-2">
        <Palette className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>
          Your logo, colours, font and corner style are saved, and shown in this preview, but visitors, your families and their emails
          see STC&apos;s look until you add the <strong>Your own branding</strong> module.
        </span>
      </span>
      {owner ? (
        <Link href="/lms-home/org/modules" className="font-medium underline underline-offset-2 hover:no-underline whitespace-nowrap">
          Add the module
        </Link>
      ) : (
        <span className="font-medium">Ask the owner to add it</span>
      )}
    </div>
  );
}

type ListKey = "services" | "features" | "testimonials" | "faqs";

function ImageField({ label, value, onChange }: { label: string; value?: string; onChange: (url?: string) => void }) {
  const [busy, setBusy] = useState(false);
  const id = `img-${label.replace(/\s/g, "-").toLowerCase()}`;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex flex-wrap items-center gap-3">
        {value && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" loading="lazy" decoding="async" className="h-16 w-24 rounded-md border object-cover" />
        )}
        <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-gray-50">
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ImagePlus className="size-4" aria-hidden="true" />}
          {busy ? "Uploading..." : value ? "Replace" : "Upload image"}
        </label>
        <input
          id={id}
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            if (file.size > 2 * 1024 * 1024) return ToastError("Images must be 2MB or smaller");
            setBusy(true);
            try {
              onChange((await uploadToCloudinary(file, "org-content")).url);
            } catch (err) {
              ToastError(err instanceof Error ? err.message : "Upload failed");
            } finally {
              setBusy(false);
            }
          }}
        />
        {value && (
          <button type="button" onClick={() => onChange(undefined)} className="text-sm text-red-600 hover:underline whitespace-nowrap">
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

export default function OrgPageEditor() {
  const { data, error, loading, reload } = useMyOrganization();
  const { user } = useUser();
  const [draft, setDraft] = useState<OrgLandingContent>({});
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  // Start from what is waiting for review, else from the live page.
  useEffect(() => {
    if (!data) return;
    queueMicrotask(() => setDraft(((data.pendingContent?.proposed as OrgLandingContent) ?? data.organization.liveContent) || {}));
  }, [data]);

  const live = useMemo(() => data?.organization.liveContent ?? {}, [data]);
  const changes = useMemo(() => changedFields(live, draft), [live, draft]);
  const hasBranding = data?.organization.activeModules.includes("OWN_BRANDING");

  if (loading && !data) return <Loader2 className="mx-auto mt-20 size-8 animate-spin text-gray-400" aria-label="Loading" />;
  if (error || !data) return <p className="text-red-600">{error}</p>;

  const set = <K extends keyof OrgLandingContent>(k: K, v: OrgLandingContent[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const text = (k: keyof OrgLandingContent, label: string, opts: { area?: boolean; max: number; type?: string } = { max: 120 }) => (
    <div className="space-y-1.5">
      <Label htmlFor={`f-${k}`}>{label}</Label>
      {opts.area ? (
        <Textarea id={`f-${k}`} rows={5} maxLength={opts.max} value={(draft[k] as string) ?? ""} onChange={(e) => set(k, e.target.value as never)} />
      ) : (
        <Input id={`f-${k}`} type={opts.type ?? "text"} maxLength={opts.max} value={(draft[k] as string) ?? ""} onChange={(e) => set(k, e.target.value as never)} />
      )}
    </div>
  );

  const colour = (k: "primaryColor" | "accentColor", label: string, hint: string, fallback: string, fallbackLabel: string) => (
    <div className="space-y-1.5">
      <Label htmlFor={`f-${k}`}>{label}</Label>
      <p className="text-xs text-gray-500">{hint}</p>
      <div className="flex items-center gap-3">
        <input id={`f-${k}`} type="color" value={draft[k] || fallback} onChange={(e) => set(k, e.target.value)} className="h-10 w-14 cursor-pointer rounded border" />
        <span className="font-mono text-sm text-gray-600">{draft[k] || fallbackLabel}</span>
        {draft[k] && (
          <button type="button" onClick={() => set(k, undefined)} className="text-sm text-red-600 hover:underline whitespace-nowrap">
            Reset
          </button>
        )}
      </div>
    </div>
  );

  const list = <T extends OrgLandingItem | OrgTestimonial | OrgFaq>(k: ListKey, label: string, blank: T, fields: { key: keyof T; label: string; area?: boolean; max: number }[]) => {
    const items = ((draft[k] as T[] | undefined) ?? []) as T[];
    const update = (next: T[]) => set(k, next as never);
    return (
      <fieldset className="space-y-3 rounded-xl border p-4">
        <legend className="px-1 font-semibold">{label}</legend>
        {items.map((item, i) => (
          <div key={i} className="space-y-2 rounded-lg bg-gray-50 p-3">
            {fields.map((f) => (
              <div key={String(f.key)} className="space-y-1">
                <Label htmlFor={`${k}-${i}-${String(f.key)}`} className="text-xs text-gray-600">
                  {f.label}
                </Label>
                {f.area ? (
                  <Textarea
                    id={`${k}-${i}-${String(f.key)}`}
                    rows={3}
                    maxLength={f.max}
                    value={(item[f.key] as string) ?? ""}
                    onChange={(e) => update(items.map((it, j) => (j === i ? { ...it, [f.key]: e.target.value } : it)))}
                  />
                ) : (
                  <Input
                    id={`${k}-${i}-${String(f.key)}`}
                    maxLength={f.max}
                    value={(item[f.key] as string) ?? ""}
                    onChange={(e) => update(items.map((it, j) => (j === i ? { ...it, [f.key]: e.target.value } : it)))}
                  />
                )}
              </div>
            ))}
            <button type="button" onClick={() => update(items.filter((_, j) => j !== i))} className="inline-flex items-center gap-1 text-sm text-red-600 hover:underline whitespace-nowrap">
              <Trash2 className="size-4" aria-hidden="true" /> Remove
            </button>
          </div>
        ))}
        <button type="button" onClick={() => update([...items, { ...blank }])} className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline whitespace-nowrap">
          <Plus className="size-4" aria-hidden="true" /> Add
        </button>
      </fieldset>
    );
  };

  const submit = async () => {
    setSaving(true);
    const [res, err] = await SubmitOrgContentAction(draft);
    setSaving(false);
    if (res?.success) {
      ToastSuccess("Sent to STC for approval");
      reload();
    } else ToastError(err || res?.message || "Could not send");
  };

  const withdraw = async () => {
    if (!data.pendingContent) return;
    const [res, err] = await WithdrawOrgChangeAction(data.pendingContent.id);
    if (res?.success) {
      ToastSuccess("Withdrawn - your live page is unchanged");
      reload();
    } else ToastError(err || res?.message || "Could not withdraw");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your page</h1>
          <p className="text-sm text-gray-600">stctutors.com/o/{data.organization.slug} · every change is reviewed by STC before it goes live.</p>
        </div>
        <button type="button" onClick={() => setShowPreview((v) => !v)} className="inline-flex items-center gap-2 rounded-md border bg-white px-3 py-2 text-sm hover:bg-gray-50 whitespace-nowrap">
          <Eye className="size-4" aria-hidden="true" /> {showPreview ? "Back to editing" : "Preview"}
        </button>
      </div>

      <OrgStatusBanner org={data.organization} />
      {!hasBranding && <BrandingModuleNotice owner={isOrgOwner(user)} />}

      {data.pendingContent && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <span>Your changes from {new Date(data.pendingContent.updatedAt).toLocaleString()} are waiting for STC. Sending again replaces them.</span>
          <button type="button" onClick={withdraw} className="inline-flex items-center gap-1 font-medium hover:underline whitespace-nowrap">
            <Undo2 className="size-4" aria-hidden="true" /> Withdraw
          </button>
        </div>
      )}

      {showPreview ? (
        <div className="overflow-hidden rounded-2xl border shadow-sm">
          <OrgStorefront name={data.organization.name} content={draft} preview />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <section className="space-y-4 rounded-2xl border bg-white p-5">
              <h2 className="font-semibold">Top of the page</h2>
              {text("heroHeading", "Headline", { max: 120 })}
              {text("heroSubheading", "Sub-headline", { area: true, max: 300 })}
              {text("ctaLabel", "Button text (e.g. Book a free class)", { max: 40 })}
              <ImageField label="Hero image" value={draft.heroImageUrl} onChange={(url) => set("heroImageUrl", url)} />
            </section>
            <section className="space-y-4 rounded-2xl border bg-white p-5">
              <h2 className="font-semibold">About you</h2>
              {text("aboutHeading", "Heading", { max: 120 })}
              {text("aboutBody", "Text", { area: true, max: 4000 })}
            </section>
            <section className="space-y-4 rounded-2xl border bg-white p-5">
              {list<OrgLandingItem>("services", "What we teach", { title: "", description: "" }, [
                { key: "title", label: "Subject / programme", max: 120 },
                { key: "description", label: "Description", area: true, max: 600 },
              ])}
              {list<OrgLandingItem>("features", "Why families choose us", { title: "", description: "" }, [
                { key: "title", label: "Reason", max: 120 },
                { key: "description", label: "Detail", area: true, max: 600 },
              ])}
              {list<OrgTestimonial>("testimonials", "Testimonials", { name: "", role: "", quote: "" }, [
                { key: "name", label: "Name", max: 80 },
                { key: "role", label: "Who they are (e.g. Parent of a Year 6 pupil)", max: 80 },
                { key: "quote", label: "What they said", area: true, max: 600 },
              ])}
              {list<OrgFaq>("faqs", "Frequently asked questions", { question: "", answer: "" }, [
                { key: "question", label: "Question", max: 200 },
                { key: "answer", label: "Answer", area: true, max: 1500 },
              ])}
            </section>
            <section className="grid gap-4 rounded-2xl border bg-white p-5 sm:grid-cols-2">
              <h2 className="font-semibold sm:col-span-2">Contact</h2>
              {text("contactEmail", "Email", { max: 200, type: "email" })}
              {text("contactPhone", "Phone", { max: 40, type: "tel" })}
              {text("whatsapp", "WhatsApp number (with country code)", { max: 40, type: "tel" })}
              {text("address", "Address", { max: 300 })}
            </section>
            <section className="space-y-4 rounded-2xl border bg-white p-5">
              <h2 className="font-semibold">Branding</h2>
              <p className="text-sm text-gray-600">Used on your page, in your families&apos; dashboard and on the emails they get from STC.</p>
              <ImageField label="Logo" value={draft.logoUrl} onChange={(url) => set("logoUrl", url)} />
              {colour("primaryColor", "Main colour", "Big blocks: the top of the page, testimonials, the dashboard strip", "#1800ad", "STC navy (default)")}
              {colour("accentColor", "Accent colour", "Buttons, numbers and icons", "#25d0ff", "STC cyan (default)")}
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Heading font</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {HEADING_FONTS.map((f) => {
                    const active = (draft.headingFont ?? "MODERN") === f.key;
                    return (
                      <button
                        key={f.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => set("headingFont", f.key === "MODERN" ? undefined : f.key)}
                        className={`${f.className} rounded-lg border p-3 text-left transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${active ? "border-blue-600 bg-blue-600/5" : "hover:bg-gray-50"}`}
                      >
                        <span className="block text-lg font-semibold [font-family:var(--font-org-display)]">{f.label}</span>
                        <span className="block text-xs text-gray-600">{f.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Buttons and cards</legend>
                <div className="flex flex-wrap gap-2">
                  {CORNER_OPTIONS.map((o) => {
                    const active = (draft.cornerStyle ?? "ROUNDED") === o.key;
                    return (
                      <button
                        key={o.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => set("cornerStyle", o.key === "ROUNDED" ? undefined : o.key)}
                        className={`whitespace-nowrap flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${active ? "border-blue-600 bg-blue-600/5 font-medium" : "hover:bg-gray-50"}`}
                      >
                        <span className={`h-5 w-9 ${o.shape} bg-blue-600`} aria-hidden="true" />
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </section>
            <section className="space-y-4 rounded-2xl border bg-white p-5">
              <h2 className="font-semibold">Search and link previews</h2>
              {text("seoTitle", "Title (shown in Google and WhatsApp previews)", { max: 70 })}
              {text("seoDescription", "Description", { area: true, max: 170 })}
            </section>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-4 space-y-4 rounded-2xl border bg-white p-5">
              <h2 className="font-semibold">Changes from your live page</h2>
              {changes.length === 0 ? (
                <p className="text-sm text-gray-500">No changes yet.</p>
              ) : (
                <ul className="space-y-1 text-sm">
                  {changes.map((k) => (
                    <li key={k} className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-amber-500" aria-hidden="true" /> {CONTENT_LABELS[k]}
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={submit}
                disabled={saving || changes.length === 0}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
              >
                {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
                Send for approval
              </button>
              {changes.length > 0 && (
                <button type="button" onClick={() => setDraft(live)} className="w-full text-center text-sm text-gray-600 hover:underline">
                  Discard changes (back to live page)
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
