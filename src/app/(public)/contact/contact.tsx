"use client";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { usePageSection } from "@/hooks/use-page-section";
import { PageSectionKey } from "@/types/content";
import { DEFAULT_CONTACT } from "@/constants/default-contact";
import { SendContactMessageAction } from "@/server/contact";
import { SiteIcon } from "@/lib/site-icon";


const Contact = () => {
  const content = usePageSection(PageSectionKey.CONTACT_INFO, DEFAULT_CONTACT);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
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
    });
    setIsSending(false);

    if (error) {
      setSendError(error);
      return;
    }
    setSubmitted(true);
    setFormData({ name: "", email: "", subject: "", message: "" });
  };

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
                <Phone className="text-stc-accent" />
                <span className="text-stc-muted">{phone}</span>
              </div>
            ))}
            {content.emails.map((email) => (
              <div key={email} className="flex items-center gap-4">
                <Mail className="text-stc-accent" />
                <span className="text-stc-muted">{email}</span>
              </div>
            ))}
            {content.address && (
              <div className="flex items-center gap-4">
                <MapPin className="text-stc-accent" />
                <span className="text-stc-muted">{content.address}</span>
              </div>
            )}
            {content.hours && (
              <div className="flex items-center gap-4">
                <Clock className="text-stc-accent" />
                <span className="text-stc-muted">{content.hours}</span>
              </div>
            )}

             {/* Social Links */}
      <div className="flex gap-4 mt-6">
        {content.socialLinks.map((social) => {
          return (
            <motion.a
              key={social.platform + social.url}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.platform}
              className="text-stc-accent hover:text-stc-royal-hover transition-colors p-2 rounded-full hover:bg-stc-cyan-soft"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
            >
              <SiteIcon value={social.icon || social.platform} size={20} fallback="globe" />
            </motion.a>
          );
        })}
      </div>
          </motion.div>

          {/* Right: Form */}
          <motion.form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-3xl border border-stc-border bg-stc-bg p-6 sm:p-8"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div>
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                value={formData.name}
                onChange={handleChange}
                className={`w-full p-3 border rounded-md ${
                  errors.name ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
            </div>
            <div>
              <input
                type="email"
                name="email"
                placeholder="Your Email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full p-3 border rounded-md ${
                  errors.email ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
            </div>
            <input
              type="text"
              name="subject"
              placeholder="Subject (Optional)"
              value={formData.subject}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-md"
            />
            <div>
              <textarea
                name="message"
                placeholder="Your Message"
                value={formData.message}
                onChange={handleChange}
                className={`w-full p-3 border rounded-md h-32 ${
                  errors.message ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.message && <p className="text-red-500 text-sm mt-1">{errors.message}</p>}
            </div>
            <button
              type="submit"
              disabled={isSending}
              className="inline-flex min-h-12 items-center rounded-full bg-stc-royal px-8 py-3 font-semibold text-white transition-colors hover:bg-stc-royal-hover disabled:opacity-60"
            >
              {isSending ? "Sending..." : "Send Message"}
            </button>
            {sendError && <p className="text-red-600 mt-3 text-sm">{sendError}</p>}
            {submitted && (
              <p className="text-green-600 mt-3 text-sm">
                Message sent! We&apos;ll get back to you soon.
              </p>
            )}
          </motion.form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
