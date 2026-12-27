"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ConsentCheckbox from "@/components/forms/consent-checkbox";
import FileUploadField from "@/components/ui/custom/file-upload-field";
import { CAREER_RESUME_UPLOAD_LIMITS } from "@/constants/upload-limits";
import { UploadedFile } from "@/lib/cloudinary-upload";
import { SubmitCareerApplicationAction } from "@/server/careers";
import { GetJobOpeningQuestionsAction } from "@/reads/careers";
import { JobOpening, JobOpeningQuestion, JobOpeningQuestionFieldType } from "@/types/content";

type AnswerValue = string | string[];

// One opening's own extra question, rendered by fieldType - same small set
// CustomFormField's tutor/student flows already use (see stcbe's
// JobOpeningQuestionFieldType), kept here as its own small renderer since
// this form isn't part of that unrelated signup-flow system.
function QuestionField({
  question,
  value,
  onChange,
}: {
  question: JobOpeningQuestion;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
}) {
  const id = `career-q-${question.id}`;
  const label = `${question.label}${question.required ? " (required)" : ""}`;

  switch (question.fieldType) {
    case JobOpeningQuestionFieldType.TEXTAREA:
      return (
        <div>
          <label htmlFor={id} className={LABEL}>{label}</label>
          <textarea
            id={id}
            required={question.required}
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
            rows={4}
            className="w-full p-3 border border-gray-300 rounded-md"
          />
        </div>
      );
    case JobOpeningQuestionFieldType.DROPDOWN:
      return (
        <div>
          <label htmlFor={id} className={LABEL}>{label}</label>
          <select
            id={id}
            required={question.required}
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-md bg-white"
          >
            <option value="" disabled>
              Select...
            </option>
            {question.options?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      );
    case JobOpeningQuestionFieldType.CHECKBOX: {
      const selected = Array.isArray(value) ? value : [];
      const toggle = (option: string) =>
        onChange(selected.includes(option) ? selected.filter((o) => o !== option) : [...selected, option]);
      return (
        <fieldset>
          <legend className={LABEL}>{label}</legend>
          <div className="space-y-1">
            {question.options?.map((option) => (
              <label key={option} className="flex items-center gap-2 text-sm text-gray-800">
                <input type="checkbox" className="size-4" checked={selected.includes(option)} onChange={() => toggle(option)} />
                {option}
              </label>
            ))}
          </div>
        </fieldset>
      );
    }
    case JobOpeningQuestionFieldType.DATE:
      return (
        <div>
          <label htmlFor={id} className={LABEL}>{label}</label>
          <input
            id={id}
            required={question.required}
            type="date"
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-md"
          />
        </div>
      );
    case JobOpeningQuestionFieldType.NUMBER:
      return (
        <div>
          <label htmlFor={id} className={LABEL}>{label}</label>
          <input
            id={id}
            required={question.required}
            type="number"
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-md"
          />
        </div>
      );
    default:
      return (
        <div>
          <label htmlFor={id} className={LABEL}>{label}</label>
          <input
            id={id}
            required={question.required}
            type="text"
            value={(value as string) ?? ""}
            onChange={(e) => onChange(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-md"
          />
        </div>
      );
  }
}

const LABEL = "text-sm font-medium text-gray-800 block mb-1";

function isBlank(value: AnswerValue | undefined): boolean {
  return value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
}

// The generic apply form for any non-tutor JobOpening - see CareersPage's
// isTutorRole branch for why the tutor listing skips this entirely. Fixed
// fields (name/email/phone/resume/cover letter) apply to every opening;
// `questions` are that opening's own extra fields, configured by a Super
// Admin under Site Content > Job Openings.
export default function CareerApplicationForm({ opening, onClose }: { opening: JobOpening; onClose: () => void }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState<UploadedFile | undefined>();
  const [questions, setQuestions] = useState<JobOpeningQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(false);

  useEffect(() => {
    GetJobOpeningQuestionsAction(opening.id).then(([res]) => setQuestions(res?.data ?? []));
  }, [opening.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !resume) {
      setError("Name, email and a resume are required");
      return;
    }
    const missing = questions.filter((q) => q.required && isBlank(answers[q.id]));
    if (missing.length > 0) {
      setError(`Please answer: ${missing.map((q) => q.label).join(", ")}`);
      return;
    }
    if (!privacyConsent) {
      setError("Please tick the box to agree before sending your application");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    const [, err] = await SubmitCareerApplicationAction({
      jobOpeningId: opening.id,
      fullName,
      email,
      phone: phone || undefined,
      resumeUrl: resume.url,
      coverLetter: coverLetter || undefined,
      customFieldResponses: questions.length > 0 ? answers : undefined,
      privacyConsent: true,
    });
    setIsSubmitting(false);

    if (err) {
      setError(err);
      return;
    }
    setSubmitted(true);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg max-h-[85svh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Apply for {opening.title}</DialogTitle>
        </DialogHeader>

        {submitted ? (
          <div className="py-6 text-center space-y-2">
            <p role="status" className="text-green-800 font-medium">Application sent!</p>
            <p className="text-sm text-gray-600">We&apos;ve received it and will reach out if you&apos;re shortlisted.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="career-name" className={LABEL}>Full name</label>
              <input
                type="text"
                id="career-name"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="career-email" className={LABEL}>Email address</label>
              <input
                type="email"
                id="career-email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="career-phone" className={LABEL}>Phone number (optional)</label>
              <input
                type="tel"
                id="career-phone"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label htmlFor="career-resume" className={LABEL}>Resume/CV (required)</label>
              <FileUploadField
                id="career-resume"
                folder="careers/resumes"
                value={resume}
                onChange={setResume}
                limits={CAREER_RESUME_UPLOAD_LIMITS}
              />
            </div>
            <div>
              <label htmlFor="career-cover" className={LABEL}>Cover letter (optional)</label>
              <textarea
                id="career-cover"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={4}
                className="w-full p-3 border border-gray-300 rounded-md"
              />
            </div>

            {questions.map((question) => (
              <QuestionField
                key={question.id}
                question={question}
                value={answers[question.id]}
                onChange={(value) => setAnswers((prev) => ({ ...prev, [question.id]: value }))}
              />
            ))}

            <ConsentCheckbox kind="privacy" checked={privacyConsent} onChange={setPrivacyConsent} />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-stc-royal text-white px-6 py-3 rounded-md hover:bg-stc-royal-hover transition disabled:opacity-60 whitespace-nowrap"
            >
              {isSubmitting ? "Submitting..." : "Submit application"}
            </button>
            <div aria-live="polite">{error && <p className="text-sm font-medium text-red-700">{error}</p>}</div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
