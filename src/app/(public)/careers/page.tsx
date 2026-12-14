"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Globe2,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { usePageSection } from "@/hooks/use-page-section";
import { GetJobOpeningsAction } from "@/server/content";
import { CareersIntroContent, JobEmploymentType, JobOpening, PageSectionKey } from "@/types/content";
import { sanitizeRichText } from "@/lib/sanitize-html";
import CareerApplicationForm from "./CareerApplicationForm";
import { IntakeClosedDialog, useIntakeClosed } from "@/components/intake-closed";
import PageFaq from "@/components/faq-section";

// Purely decorative - a quick visual read of the platform before the text
// sections below, same spirit as the emoji/trophy chrome on CTA.tsx.
const STATS = [
  { icon: Globe2, value: "5+ Countries", label: "Nigeria, UK, USA, Canada & more" },
  { icon: Users, value: "100% Remote", label: "Work from anywhere in the world" },
  { icon: Clock, value: "Flexible Hours", label: "Set a schedule that fits your life" },
  { icon: GraduationCap, value: "Growing Team", label: "Tutors and staff across every vertical" },
];

// Cycled by index to give each admin-edited bullet its own icon without
// needing to store one per item in the CMS.
const BULLET_ICONS = [Sparkles, ShieldCheck, Wallet, Globe2, Users, Clock, GraduationCap];

// Mirrors Stc-SuperAdmin's DEFAULT_CAREERS_INTRO (page-sections-tab.tsx) - keep in sync.
const DEFAULT_INTRO: CareersIntroContent = {
  heading: "Join the STC Tutors Team",
  body: "STC Tutors is a global online tutoring platform connecting students in Nigeria, Africa, the UK, the USA, Canada and beyond with expert tutors and staff. We're always looking for talented people to grow with us - as a tutor or across our wider team.",
  aboutHeading: "Who we are",
  aboutBody: "STC Tutors is a fully virtual education company serving learners worldwide. Our team works remotely across time zones to deliver tutoring, tech training, and personal development programs to students of all ages.",
  lookingForHeading: "The tutors and staff we look for",
  lookingForItems: [
    "Subject-matter experts across academic tutoring, exam preparation, tech skills, and languages",
    "Patient, reliable communicators who can teach students of different ages and backgrounds",
    "Comfortable teaching online and using virtual classroom tools",
    "Available for consistent, scheduled sessions with students across different time zones",
    "Committed to STC's vetting, training, and quality standards",
  ],
  whyJoinHeading: "Why join STC Tutors",
  whyJoinItems: [
    "Work remotely, from anywhere in the world",
    "Flexible scheduling that fits around your life",
    "Be part of a genuinely global learning community",
    "Ongoing training and support, not just a one-off onboarding",
    "Transparent pay, handled entirely through the platform",
  ],
};

const EMPLOYMENT_TYPE_LABEL: Record<JobEmploymentType, string> = {
  [JobEmploymentType.FULL_TIME]: "Full-time",
  [JobEmploymentType.PART_TIME]: "Part-time",
  [JobEmploymentType.CONTRACT]: "Contract",
  [JobEmploymentType.INTERNSHIP]: "Internship",
  [JobEmploymentType.VOLUNTEER]: "Volunteer",
  [JobEmploymentType.PARTNERSHIP]: "Partnership",
};

// The standing "Become a Tutor" opening (see stcbe's IJobOpening.isTutorRole)
// only ever exists once an admin creates it in Site Content > Job Openings -
// this is the fallback so the platform's single most important opening is
// never missing from its own careers page on a fresh deploy.
const FALLBACK_TUTOR_OPENING: JobOpening = {
  id: "__become-a-tutor__",
  title: "Become a Tutor",
  slug: "become-a-tutor",
  department: "Teaching",
  location: "Remote / Online",
  employmentType: JobEmploymentType.PART_TIME,
  summary: "Teach students online on your own schedule - subjects, exam prep, skills and more.",
  description: "",
  requirements: [],
  isTutorRole: true,
};

export default function CareersPage() {
  const intro = usePageSection(PageSectionKey.CAREERS_INTRO, DEFAULT_INTRO);
  const [openings, setOpenings] = useState<JobOpening[] | null>(null);
  const [applyingTo, setApplyingTo] = useState<JobOpening | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const tutorClosed = useIntakeClosed(["TUTOR_APPLICATION"]);
  const careerClosed = useIntakeClosed(["CAREER_APPLICATION"]);
  const [closedNotice, setClosedNotice] = useState<string | null>(null);

  useEffect(() => {
    GetJobOpeningsAction().then(([res]) => setOpenings(res?.data ?? []));
  }, []);

  const hasTutorOpening = openings?.some((o) => o.isTutorRole);
  const listed = openings ? (hasTutorOpening ? openings : [FALLBACK_TUTOR_OPENING, ...openings]) : null;

  return (
    <main>
      {/* Hero */}
      <div className="border-b border-stc-border bg-stc-surface">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 pb-16 pt-16 lg:grid-cols-12 lg:pb-24 lg:pt-24">
          <div className="lg:col-span-6">
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.16em] text-stc-accent">Careers</p>
            <h1 className="text-4xl font-bold leading-[1.05] text-stc-ink sm:text-5xl lg:text-6xl">{intro.heading}</h1>
          </div>
          <p
            className="self-end text-lg leading-relaxed text-stc-muted lg:col-span-5 lg:col-start-8"
            dangerouslySetInnerHTML={{ __html: sanitizeRichText(intro.body) }}
          />
        </div>
      </div>

      {/* Stats strip - a quick visual read of the platform. */}
      <div className="bg-stc-royal">
        <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white">
          {STATS.map(({ icon: Icon, value, label }) => (
            <div key={value} className="flex flex-col items-center gap-2">
              <Icon className="size-7 text-stc-cyan" aria-hidden />
              <p className="text-lg font-bold">{value}</p>
              <p className="text-xs text-white">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Who we are / why join / what we look for - the employer-branding
          content a candidate should see before a bare list of postings. */}
      <div className="max-w-5xl mx-auto px-6 py-16 space-y-14">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-xl font-semibold text-stc-ink mb-3">{intro.aboutHeading}</h2>
          <p
            className="text-stc-muted leading-relaxed"
            dangerouslySetInnerHTML={{ __html: sanitizeRichText(intro.aboutBody) }}
          />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-stc-ink mb-6 text-center">{intro.whyJoinHeading}</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {intro.whyJoinItems.map((item, i) => {
              const Icon = BULLET_ICONS[i % BULLET_ICONS.length];
              return (
                <div key={item} className="bg-white rounded-xl shadow-sm border border-stc-border p-5 flex gap-3">
                  <Icon className="size-6 text-stc-accent shrink-0" />
                  <p className="text-sm text-stc-muted">{item}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-stc-bg rounded-xl p-6">
          <h2 className="text-xl font-semibold text-stc-ink mb-3">{intro.lookingForHeading}</h2>
          <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2">
            {intro.lookingForItems.map((item) => (
              <li key={item} className="flex items-start gap-2 text-stc-muted">
                <CheckCircle2 className="size-5 text-stc-accent shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Open positions */}
      <div className="max-w-5xl mx-auto px-6 pb-16">
        <h2 className="text-2xl font-bold text-stc-ink mb-6">Open positions</h2>

        {listed === null ? (
          <p className="text-stc-muted">Loading openings...</p>
        ) : listed.length === 0 ? (
          <p className="text-stc-muted">No open positions right now - check back soon.</p>
        ) : (
          <div className="space-y-4">
            {listed.map((opening) => {
              const isExpanded = expandedId === opening.id;
              return (
                <div key={opening.id} className="bg-white rounded-xl shadow-sm border border-stc-border p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold text-stc-ink">{opening.title}</h3>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-stc-muted mt-1">
                        <span className="flex items-center gap-1">
                          <Briefcase className="size-4" /> {opening.department} · {EMPLOYMENT_TYPE_LABEL[opening.employmentType]}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="size-4" /> {opening.location}
                        </span>
                      </div>
                      <p className="text-sm text-stc-muted mt-3">{opening.summary}</p>
                    </div>
                    <div className="shrink-0">
                      {opening.isTutorRole ? (
                        tutorClosed ? (
                          <button
                            onClick={() => setClosedNotice(tutorClosed)}
                            className="inline-block bg-stc-royal text-white px-6 py-3 rounded-md hover:bg-stc-royal-hover transition text-center"
                          >
                            Become a Tutor
                          </button>
                        ) : (
                          <Link
                            href="/auth/apply-tutor"
                            className="inline-block bg-stc-royal text-white px-6 py-3 rounded-md hover:bg-stc-royal-hover transition text-center"
                          >
                            Become a Tutor
                          </Link>
                        )
                      ) : (
                        <button
                          onClick={() => (careerClosed ? setClosedNotice(careerClosed) : setApplyingTo(opening))}
                          className="bg-stc-royal text-white px-6 py-3 rounded-md hover:bg-stc-royal-hover transition"
                        >
                          Apply
                        </button>
                      )}
                    </div>
                  </div>

                  {(opening.description || opening.requirements.length > 0) && (
                    <>
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : opening.id)}
                        className="text-sm font-medium text-stc-accent hover:underline mt-3"
                      >
                        {isExpanded ? "Hide details" : "View details"}
                      </button>
                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-stc-border space-y-3">
                          {opening.description && (
                            <div className="text-sm text-stc-muted space-y-2">
                              {opening.description.split("\n\n").map((paragraph, i) => (
                                <p key={i}>{paragraph}</p>
                              ))}
                            </div>
                          )}
                          {opening.requirements.length > 0 && (
                            <div>
                              <p className="text-sm font-medium text-stc-ink mb-1">What we&apos;re looking for</p>
                              <ul className="list-disc list-inside text-sm text-stc-muted space-y-0.5">
                                {opening.requirements.map((req) => (
                                  <li key={req}>{req}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <PageFaq sectionKey={PageSectionKey.FAQ_CAREERS} />

      {closedNotice && <IntakeClosedDialog message={closedNotice} onClose={() => setClosedNotice(null)} />}
      {applyingTo && <CareerApplicationForm opening={applyingTo} onClose={() => setApplyingTo(null)} />}
    </main>
  );
}
