import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  Building2,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  FileText,
  GraduationCap,
  LayoutTemplate,
  Lock,
  MessagesSquare,
  MonitorPlay,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { GetOrgPlanCatalogueAction, GetPublicRevenueShareAction } from "@/server/organization";
import { keepWords, ratesFrom } from "@/lib/org-rates";
import { orgBody, orgDisplay } from "@/components/org/fonts";
import OrgMotion from "@/components/org/OrgMotion";
import PlanComparison from "./_components/PlanComparison";

export const metadata: Metadata = {
  title: "Teach on STC Tutors - for organisations and independent tutors",
  description:
    "Run your tutoring service on STC Tutors: your own page, courses, tutors, live classes and payments in many currencies. Revenue share with nothing upfront, or a monthly plan.",
};

// Prices can change in Super Admin, so this page is rebuilt now and then rather than frozen at build time.
export const revalidate = 600;

const WHO = [
  { icon: Building2, title: "Schools, tuition centres and training companies", body: "With your own tutors and students, including groups with several branches." },
  { icon: UserRound, title: "Independent tutors", body: "A professional page, and no more chasing payments and schedules by hand." },
  { icon: GraduationCap, title: "Course creators", body: "A subject or programme you want to sell to students at home and abroad." },
];

const PROVIDES = [
  { icon: LayoutTemplate, title: "Your own page", body: "stctutors.com/o/your-name, with your story, services, testimonials and contact details. You edit it; STC reviews changes." },
  { icon: BookOpenCheck, title: "Your courses", body: "You create courses with lessons and resources and price them in every currency you sell in. STC reviews each one before it goes live." },
  { icon: Users, title: "Your tutors", body: "Invite them by email. They complete STC's vetting, get their own dashboard, and teach only your students." },
  { icon: CalendarDays, title: "Scheduling and attendance", body: "Class times students choose, rescheduling, tutor clock-in and clock-out on every class." },
  { icon: MonitorPlay, title: "Live classes", body: "Your own Zoom, Google Meet or Teams links, joined from the LMS at no cost - or STC's in-app classroom, charged per participant-minute where STC offers it." },
  { icon: CreditCard, title: "Payments in many currencies", body: "Families pay in their own currency, by card, bank transfer, mobile money and other local options." },
  { icon: FileText, title: "Monthly statements", body: "Every payment, where each family came from, STC's share or fee, and what STC pays you." },
  { icon: MessagesSquare, title: "Messaging and feedback", body: "Messages between families, tutors and your staff; feedback and progress after every class." },
];

const STEPS = [
  { title: "Apply", body: "Sign up as an organisation or an independent tutor, choose your page address, and choose revenue share or a monthly plan." },
  { title: "Get approved", body: "Verify your email. STC reviews your application and lets you know." },
  { title: "Set up", body: "Write your page, create your courses and invite your tutors. STC approves anything families will see." },
  { title: "Teach and get paid", body: "Allocate your tutors, families sign up from your page and pay through STC, and STC pays you monthly." },
];

const SAFEGUARDS = [
  { icon: ShieldCheck, text: "Every tutor completes STC's full application, references and vetting, and teaches only subjects STC approves." },
  { icon: ClipboardCheck, text: "STC reviews each course, and each change to your page, before families see it." },
  { icon: Lock, text: "You see your own families' full contact details. Families STC refers to you keep theirs masked." },
  { icon: BadgeCheck, text: "Your courses are sold only to your families - never to other organisations' or to STC's." },
];

const FAQ = [
  { q: "Can I switch between revenue share and a monthly plan?", a: "Yes, from your dashboard. A bigger plan starts as soon as you pay the difference; a smaller plan or going back to revenue share starts when your current month ends." },
  { q: "Which currency do I pay my plan in?", a: "Your own currency wherever STC has set a price for it. You pay by card, bank transfer, mobile money or another option the checkout offers in your country." },
  { q: "How long do I commit for?", a: "Your first term is 12 months from the day STC approves you (STC can agree a different end date with you). After it your programme simply continues; to leave, give notice at least 7 days before the end. When you leave, booked classes still go ahead and STC pays what you are owed." },
  { q: "What happens if a plan invoice isn't paid?", a: "You get reminders. Ten days after an invoice is due your page goes offline until it is paid, and comes back as soon as it is." },
  { q: "Do I need my own tutors?", a: "Usually, yes - your tutors teach your families. When none of yours is free, STC can place one of its own vetted tutors, at no extra cost." },
];

const cta =
  "group inline-flex min-h-12 items-center gap-2 rounded-full bg-[#D97706] px-6 py-3 font-semibold text-[#0f172a] transition-colors duration-200 hover:bg-[#b45309] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

export default async function OrganisationsPage() {
  const [[catRes], [rsRes]] = await Promise.all([GetOrgPlanCatalogueAction(), GetPublicRevenueShareAction()]);
  const catalogue = catRes?.data ?? null;
  // Revenue share as Super Admin set it (falls back to the proposal's numbers).
  const { rates, vat, next } = ratesFrom(rsRes?.data);
  const keep = keepWords(rates);

  return (
    <OrgMotion className={`${orgDisplay.variable} ${orgBody.variable} min-h-screen bg-[#FAFAF7] text-slate-800 dark:bg-[#0f1115] [font-family:var(--font-org-body)]`}>
      {/* Hero */}
      <section className="bg-stc-royal text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-20 pt-16 md:grid-cols-12 md:pt-24">
          <div className="md:col-span-7" data-reveal>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-amber-300">For organisations and independent tutors</p>
            <h1 className="text-4xl font-bold leading-[1.05] tracking-tight [font-family:var(--font-org-display)] sm:text-5xl md:text-6xl [text-wrap:balance]">
              Teach on STC Tutors, under your own name.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85">
              You bring your courses, tutors and students. STC runs everything behind them: the LMS, live classes, scheduling, payments in many currencies, vetting and support.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/organisations/join" className={cta}>
                Apply to join
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
              </Link>
              <a href="#pricing" className="inline-flex min-h-12 items-center rounded-full border border-white/40 px-6 py-3 font-semibold text-white transition-colors duration-200 hover:border-white">
                See pricing
              </a>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-4 self-end md:col-span-5" data-reveal-stagger>
            <div className="col-span-2 rounded-2xl bg-white/10 p-5">
              <dt className="text-sm text-white/70">You keep, from your own families</dt>
              <dd className="text-4xl font-bold tabular-nums [font-family:var(--font-org-display)]">
                {keep.own}
                <span className="ml-2 text-base font-normal text-white/70">depending on the currency</span>
              </dd>
            </div>
            <div className="col-span-2 rounded-2xl bg-white/10 p-5">
              <dt className="text-sm text-white/70">Or a fixed monthly plan</dt>
              <dd className="text-2xl font-bold [font-family:var(--font-org-display)]">
                STC takes no share
                <span className="ml-2 text-base font-normal text-white/70">priced in your currency</span>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Who it's for */}
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-12">
        <div className="md:col-span-4" data-reveal>
          <h2 className="text-3xl font-bold tracking-tight [font-family:var(--font-org-display)]">Who it is for</h2>
          <p className="mt-3 text-slate-600">
            Running a tutoring service usually means a website, booking spreadsheets, video links, payment reminders and progress reports. On STC it all runs in one place - you, your tutors, your students and their parents each get a dashboard.
          </p>
        </div>
        <ul className="space-y-4 md:col-span-8" data-reveal-stagger>
          {WHO.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-4 border-b border-slate-200 pb-4">
              <Icon className="mt-1 size-6 shrink-0 text-stc-royal" aria-hidden="true" />
              <div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="text-slate-600">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* What STC provides */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight [font-family:var(--font-org-display)]" data-reveal>
            Everything you need to teach online, already built
          </h2>
          <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2" data-reveal-stagger>
            {PROVIDES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-sm text-slate-600">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-3xl font-bold tracking-tight [font-family:var(--font-org-display)]" data-reveal>
          How it works
        </h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-4" data-reveal-stagger>
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t-2 border-stc-royal pt-4">
              <span className="text-sm font-semibold tabular-nums text-stc-royal">0{i + 1}</span>
              <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto max-w-6xl space-y-14 px-5">
          <div className="grid gap-10 md:grid-cols-12" data-reveal>
            <div className="md:col-span-5">
              <h2 className="text-3xl font-bold tracking-tight [font-family:var(--font-org-display)]">Pricing</h2>
              <p className="mt-3 text-slate-600">No sign-up fee. Choose how you pay STC, and switch later from your dashboard. All shares and fees are before {vat}% VAT.</p>
            </div>
            <div className="md:col-span-7">
              <h3 className="text-xl font-semibold">Option 1 · Revenue share</h3>
              <p className="mt-1 text-sm text-slate-600">Nothing upfront. STC keeps a share of each payment, depending on who found the family and the currency they pay in.</p>
              <table className="mt-4 w-full text-sm">
                <thead className="text-left text-slate-500">
                  <tr>
                    <th scope="col" className="py-2 font-medium">Where the family came from</th>
                    <th scope="col" className="py-2 font-medium">You keep</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-slate-200">
                    <td className="py-3">Your own page or link</td>
                    <td className="py-3">{keep.own}{keep.ownLow !== keep.ownHigh ? ", depending on the currency the family pays in" : ""}</td>
                  </tr>
                  <tr className="border-t border-slate-200">
                    <td className="py-3">Referred by STC</td>
                    <td className="py-3">{keep.referred}</td>
                  </tr>
                </tbody>
              </table>
              <p className="mt-3 text-sm text-slate-600">
                STC&apos;s share covers card, payment and conversion fees, with a small minimum on each payment. Example: for every 100 a family of yours pays, you receive {keep.ownLow === keep.ownHigh ? keep.ownLow : `${keep.ownLow} to ${keep.ownHigh}`} (before VAT on STC&apos;s share). STC keeps at least ₦{rates.minimumFeeNgn.toLocaleString()} (or the same in your currency) per payment.
                {next && ` From ${new Date(next.effectiveFrom).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}: ${100 - Math.max(next.ownNgnPercent, next.ownOtherPercent)}-${100 - Math.min(next.ownNgnPercent, next.ownOtherPercent)}% from your own families, ${100 - next.stcReferredPercent}% from families STC refers.`}
              </p>
            </div>
          </div>

          <div data-reveal>
            <h3 className="text-xl font-semibold">Option 2 · Monthly plan</h3>
            <p className="mb-5 mt-1 max-w-3xl text-sm text-slate-600">
              A fixed fee and no share of what your own families pay - only the payment provider&apos;s fee is passed on. Families STC refers to you still carry STC&apos;s {rates.stcReferredPercent}% share.
            </p>
            <PlanComparison initial={catalogue} />
          </div>

          <p className="text-sm text-slate-600" data-reveal>
            On either option, STC tutors, class recordings and proctored exams are included at no extra cost. Classes on your own meeting links are free; STC&apos;s in-app classroom, where offered, is charged per participant-minute and invoiced monthly. STC gives 60 days&apos; notice of any price change.
          </p>
        </div>
      </section>

      {/* Safeguards */}
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-12">
        <div className="md:col-span-5" data-reveal>
          <h2 className="text-3xl font-bold tracking-tight [font-family:var(--font-org-display)]">Quality your families can trust</h2>
          <p className="mt-3 text-slate-600">Every tutor and course on STC meets the same standard, whoever brings them. That protects your students and your reputation.</p>
        </div>
        <ul className="space-y-4 md:col-span-7" data-reveal-stagger>
          {SAFEGUARDS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex gap-3">
              <Icon className="mt-0.5 size-5 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQ */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-3xl px-5">
          <h2 className="text-3xl font-bold tracking-tight [font-family:var(--font-org-display)]" data-reveal>
            Questions
          </h2>
          <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200" data-reveal-stagger>
            {FAQ.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span className="text-xl text-slate-400 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="bg-stc-royal text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-16" data-reveal>
          <h2 className="max-w-xl text-3xl font-bold tracking-tight [font-family:var(--font-org-display)]">Ready to run your tutoring service on STC?</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/organisations/join" className={cta}>
              Apply to join
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
            </Link>
            <Link href="/contact" className="inline-flex min-h-12 items-center rounded-full border border-white/40 px-6 py-3 font-semibold text-white hover:border-white">
              Talk to us first
            </Link>
          </div>
        </div>
      </section>
    </OrgMotion>
  );
}
