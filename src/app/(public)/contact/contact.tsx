"use client";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { usePageSection } from "@/hooks/use-page-section";
import { PageSectionKey } from "@/types/content";
import { DEFAULT_CONTACT } from "@/constants/default-contact";
import { SendContactMessageAction } from "@/server/contact";
import { SiteIcon } from "@/lib/site-icon";
import ConsentCheckbox from "@/components/forms/consent-checkbox";
import { BUSINESS, businessLegalLine } from "@/constants/business";


const Contact = () => {
  const content = usePageSection(PageSectionKey.CONTACT_INFO, DEFAULT_CONTACT);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.name) newErrors.name = "Name is required";
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Valid email is required";
    if (!formData.message) newErrors.message = "Message is required";
    if (!privacyConsent) newErrors.consent = "Please tick the box to agree before sending";
    return newErrors;
  };

  // Actually sends the message (it used to just show a thank-you and discard it).
  // The form is only cleared - and "sent" only shown - once the server accepted it.
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSending(true);
    setSendError(null);
    setSubmitted(false);
    const [, error] = await SendContactMessageAction({
      name: formData.name,
      email: formData.email,
      subject: formData.subject || undefined,
      message: formData.message,
      privacyConsent: true,
    });
    setIsSending(false);

    if (error) {
      setSendError(error);
      return;
    }
    setSubmitted(true);
    setFormData({ name: "", email: "", subject: "", message: "" });
    setPrivacyConsent(false);
  };

  const labelClass = "mb-1.5 block text-sm font-medium text-stc-ink";
  const fieldClass = "w-full rounded-md border bg-stc-surface p-3 text-stc-ink";
  const errorClass = "mt-1 text-sm font-medium text-red-700 dark:text-red-300";

  return (
    <section className="bg-stc-surface px-6 pb-20 pt-16 lg:pb-28 lg:pt-24">
      <div className="max-w-7xl mx-auto">
        <motion.h1
          className="mb-5 text-5xl font-bold leading-[1.05] text-stc-ink lg:text-7xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Contact Us
        </motion.h1>

        <motion.p
          className="mb-14 max-w-xl text-lg text-stc-muted"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Have a question or need help? We&apos;d love to hear from you.
        </motion.p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Left: Info */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            {content.phones.map((phone) => (
              <div key={phone} className="flex items-center gap-4">
                <Phone className="shrink-0 text-stc-accent" />
                <span className="text-stc-muted">{phone}</span>
              </div>
            ))}
            {content.emails.map((email) => (
              <div key={email} className="flex items-center gap-4">
                <Mail className="shrink-0 text-stc-accent" />
                <span className="text-stc-muted">{email}</span>
              </div>
            ))}
            {content.address && (
              <div className="flex items-center gap-4">
                <MapPin className="shrink-0 text-stc-accent" />
                <span className="text-stc-muted">{content.address}</span>
              </div>
            )}
            {content.hours && (
              <div className="flex items-center gap-4">
                <Clock className="shrink-0 text-stc-accent" />
                <span className="text-stc-muted">{content.hours}</span>
              </div>
            )}

             {/* Social Links */}
      <div className="flex gap-8 mt-6">
        {content.socialLinks.map((social) => {
          return (
            <motion.a
              key={social.platform + social.url}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${social.platform} (opens in a new tab)`}
              className="text-stc-accent hover:text-stc-royal-hover transition-colors -mx-2 p-2 rounded-full hover:bg-stc-cyan-soft"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
            >
              <SiteIcon value={social.icon || social.platform} size={20} fallback="globe" />
            </motion.a>
          );
        })}
      </div>
            <p className="border-t border-stc-border pt-6 text-sm leading-relaxed text-stc-muted">
              {BUSINESS.tradingName} is run by {businessLegalLine()}, {BUSINESS.address}.
            </p>
          </motion.div>

          {/* Right: Form */}
          <motion.form
            onSubmit={handleSubmit}
            noValidate
            aria-label="Send us a message"
            className="space-y-4 rounded-3xl border border-stc-border bg-stc-bg p-6 sm:p-8"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div>
              <label htmlFor="contact-name" className={labelClass}>
                Your name
              </label>
              <input
                id="contact-name"
                type="text"
                name="name"
                autoComplete="name"
                required
                value={formData.name}
                onChange={handleChange}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                className={`${fieldClass} ${errors.name ? "border-red-700" : "border-stc-border"}`}
              />
              {errors.name && <p id="contact-name-error" className={errorClass}>{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="contact-email" className={labelClass}>
                Your email
              </label>
              <input
                id="contact-email"
                type="email"
                name="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
                className={`${fieldClass} ${errors.email ? "border-red-700" : "border-stc-border"}`}
              />
              {errors.email && <p id="contact-email-error" className={errorClass}>{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="contact-subject" className={labelClass}>
                Subject (optional)
              </label>
              <input
                id="contact-subject"
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className={`${fieldClass} border-stc-border`}
              />
            </div>
            <div>
              <label htmlFor="contact-message" className={labelClass}>
                Your message
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                value={formData.message}
                onChange={handleChange}
                aria-invalid={errors.message ? true : undefined}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
                className={`${fieldClass} h-32 ${errors.message ? "border-red-700" : "border-stc-border"}`}
              />
              {errors.message && <p id="contact-message-error" className={errorClass}>{errors.message}</p>}
            </div>
            <ConsentCheckbox
              kind="privacy"
              checked={privacyConsent}
              onChange={(v) => {
                setPrivacyConsent(v);
                setErrors({ ...errors, consent: "" });
              }}
              error={errors.consent}
            />
            <button
              type="submit"
              disabled={isSending}
              className="inline-flex min-h-12 items-center rounded-full bg-stc-royal px-8 py-3 font-semibold text-white transition-colors hover:bg-stc-royal-hover disabled:opacity-60 whitespace-nowrap"
            >
              {isSending ? "Sending..." : "Send message"}
            </button>
            <div aria-live="polite">
              {sendError && <p className="mt-3 text-sm font-medium text-red-700 dark:text-red-300">{sendError}</p>}
              {submitted && (
                <p className="mt-3 text-sm font-medium text-green-800 dark:text-green-300">
                  Message sent! We&apos;ll get back to you soon.
                </p>
              )}
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
