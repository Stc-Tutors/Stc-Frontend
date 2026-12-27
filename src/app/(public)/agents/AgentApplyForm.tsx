"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import ConsentCheckbox from "@/components/forms/consent-checkbox";
import { CountrySelect } from "@/components/ui/country-select";
import { ApplyAgentAction } from "@/server/agent";

const field =
  "w-full rounded-xl border border-stc-border bg-stc-surface px-4 py-3 text-stc-ink placeholder:text-stc-muted/70 transition-colors duration-200 focus:border-stc-royal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stc-royal/30";
const label = "mb-1.5 block text-sm font-medium text-stc-ink";

export default function AgentApplyForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", country: "", requestedCode: "", message: "" });
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [consentError, setConsentError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!consent) {
      setConsentError("Please agree to the Privacy Policy to apply.");
      return;
    }
    setConsentError(undefined);
    setIsSending(true);
    setError(null);
    const [, err] = await ApplyAgentAction({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      country: form.country.trim() || undefined,
      requestedCode: form.requestedCode.trim() || undefined,
      message: form.message.trim(),
      privacyConsent: true,
    });
    setIsSending(false);
    if (err) {
      setError(err);
      return;
    }
    setDone(true);
  };

  if (done) {
    return (
      <div role="status" className="rounded-2xl border border-stc-border bg-stc-surface p-8">
        <CheckCircle2 className="size-10 text-stc-royal" aria-hidden="true" />
        <h3 className="mt-4 text-2xl font-bold">Thanks, {form.name.split(" ")[0] || "we got it"}.</h3>
        <p className="mt-2 text-stc-muted">
          We&apos;ve emailed you to confirm we received your application. Once we approve it, you&apos;ll get your agent code, your links and your private page by email.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-stc-border bg-stc-surface p-6 sm:p-8" noValidate={false}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="agent-name" className={label}>
            Full name
          </label>
          <input id="agent-name" required maxLength={120} autoComplete="name" className={field} value={form.name} onChange={set("name")} />
        </div>
        <div>
          <label htmlFor="agent-email" className={label}>
            Email
          </label>
          <input id="agent-email" type="email" required autoComplete="email" className={field} value={form.email} onChange={set("email")} />
        </div>
        <div>
          <label htmlFor="agent-phone" className={label}>
            Phone or WhatsApp <span className="font-normal text-stc-muted">(optional)</span>
          </label>
          <input id="agent-phone" type="tel" maxLength={40} autoComplete="tel" className={field} value={form.phone} onChange={set("phone")} />
        </div>
        <div>
          <span className={label}>
            Country <span className="font-normal text-stc-muted">(optional)</span>
          </span>
          <CountrySelect value={form.country} onChange={(country) => setForm((p) => ({ ...p, country }))} />
        </div>
      </div>
      <div>
        <label htmlFor="agent-code" className={label}>
          Code you&apos;d like <span className="font-normal text-stc-muted">(optional - letters and numbers, e.g. your name)</span>
        </label>
        <input
          id="agent-code"
          maxLength={20}
          className={`${field} font-mono tracking-wider`}
          value={form.requestedCode}
          onChange={(e) => setForm((p) => ({ ...p, requestedCode: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") }))}
          placeholder="TUNDE"
          aria-describedby="agent-code-hint"
        />
        <p id="agent-code-hint" className="mt-1 text-xs text-stc-muted">
          If it&apos;s taken, we&apos;ll pick one close to it.
        </p>
      </div>
      <div>
        <label htmlFor="agent-message" className={label}>
          How will you tell people about STC?
        </label>
        <textarea
          id="agent-message"
          required
          maxLength={2000}
          rows={4}
          className={field}
          value={form.message}
          onChange={set("message")}
          placeholder="For example: my church parents' group, my WhatsApp status, the school where I teach..."
        />
      </div>
      <ConsentCheckbox kind="privacy" checked={consent} onChange={setConsent} error={submitted ? consentError : undefined} />
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={isSending}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-stc-royal px-6 py-3 font-semibold text-white transition-colors duration-200 hover:bg-stc-royal-hover disabled:opacity-60 sm:w-auto whitespace-nowrap"
      >
        {isSending && <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
        {isSending ? "Sending..." : "Send my application"}
      </button>
    </form>
  );
}
