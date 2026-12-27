"use client";
import Image from "next/image";
import { useState } from "react";
import { Send, Trophy } from "lucide-react";
import { usePageSection } from "@/hooks/use-page-section";
import { SendContactMessageAction } from "@/server/contact";
import { CTAContent, PageSectionKey } from "@/types/content";
import ConsentCheckbox from "@/components/forms/consent-checkbox";

const DEFAULT_CTA: CTAContent = {
  imageUrl: "/image/home/graduates-celebrating.jpg",
  headline: "Unlock your potential with skilled instructors.",
  subtext: "Book a class with us today",
  // No sample grades: made-up results read as a claim about real learners. Shown only if an admin enters real ones.
  overallGrade: "",
  grades: [],
  namePlaceholder: "Enter your name",
  emailPlaceholder: "Enter your email address",
  subjectPlaceholder: "Subject (optional)",
  messagePlaceholder: "Enter your message",
  submitText: "Send Message",
  successText: "Thanks - your message has been sent. We'll get back to you soon.",
};

const CTA = () => {
  const content = usePageSection(PageSectionKey.CTA, DEFAULT_CTA);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  // This form used to have no submit handler at all - visitors filled it in and the message went nowhere. It now sends through
  // the same public contact endpoint as the Contact page (stored + delivered to the admins).
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setStatus(null);
    const [, error] = await SendContactMessageAction({
      name: form.name,
      email: form.email,
      subject: form.subject || undefined,
      message: form.message,
      privacyConsent,
    });
    setIsSending(false);
    if (error) {
      setStatus({ ok: false, text: error });
      return;
    }
    setForm({ name: "", email: "", subject: "", message: "" });
    setPrivacyConsent(false);
    setStatus({ ok: true, text: content.successText ?? DEFAULT_CTA.successText! });
  };

  const field =
    "w-full rounded-xl border border-stc-border bg-stc-surface px-4 py-3 text-stc-ink placeholder:text-stc-muted/70 transition-colors focus:border-stc-royal focus:outline-none focus:ring-2 focus:ring-stc-cyan/60";

  return (
    <section className="bg-stc-surface px-6 py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-12">
        <div className="relative lg:col-span-5" data-reveal>
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
            <Image src={content.imageUrl} alt="" fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
          </div>
          <div className="absolute -right-3 top-8 flex size-14 items-center justify-center rounded-2xl bg-stc-cyan text-stc-deep shadow-on-cyan sm:-right-6">
            <Trophy className="size-6" aria-hidden />
          </div>
          {(content.overallGrade || content.grades.length > 0) && (
          <div className="absolute -bottom-6 left-4 min-w-44 rounded-2xl bg-stc-royal p-5 text-white shadow-on-royal sm:-left-6">
            {content.overallGrade && <p className="font-display text-4xl font-bold text-stc-cyan">{content.overallGrade}</p>}
            <ul className="mt-2 space-y-1 text-sm">
              {content.grades.map((grade) => (
                <li key={grade.subject} className="flex justify-between gap-6">
                  <span className="text-white/80">{grade.subject}</span>
                  <span className="font-semibold tabular-nums">{grade.score}</span>
                </li>
              ))}
            </ul>
          </div>
          )}
        </div>

        <div className="lg:col-span-6 lg:col-start-7" data-reveal>
          <h2 className="text-4xl font-bold leading-[1.08] text-stc-ink sm:text-5xl">{content.headline}</h2>
          <p className="mt-4 text-lg text-stc-muted">{content.subtext}</p>
          <form className="mt-9 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
            <label className="grid gap-1.5 text-sm font-medium text-stc-ink">
              Name
              <input type="text" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={content.namePlaceholder} required className={field} />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-stc-ink">
              Email
              <input type="email" name="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={content.emailPlaceholder} required className={field} />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-stc-ink sm:col-span-2">
              Subject (optional)
              <input type="text" name="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder={content.subjectPlaceholder} className={field} />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-stc-ink sm:col-span-2">
              Message
              <textarea name="message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder={content.messagePlaceholder} rows={4} required className={field} />
            </label>
            <ConsentCheckbox kind="privacy" checked={privacyConsent} onChange={setPrivacyConsent} className="sm:col-span-2" />
            <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
              <button
                type="submit"
                disabled={isSending}
                className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-stc-royal px-8 py-3 font-semibold text-white transition-colors duration-200 hover:bg-stc-royal-hover disabled:opacity-60 whitespace-nowrap"
              >
                {isSending ? "Sending..." : content.submitText}
                <Send className="size-4" aria-hidden />
              </button>
              {status && (
                <p role="status" className={`text-sm font-medium ${status.ok ? "text-green-800 dark:text-green-300" : "text-red-700 dark:text-red-300"}`}>
                  {status.text}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default CTA;
