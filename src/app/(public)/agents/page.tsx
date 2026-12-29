import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, Link2, Mail, MessageCircle, Wallet } from "lucide-react";
import AgentApplyForm from "./AgentApplyForm";

export const metadata: Metadata = {
  title: "Become an STC Agent",
  description: "Tell people about STC Tutors programmes with your own code or link, and earn when the people you bring make their first payment.",
};

const STEPS = [
  { title: "Apply", body: "Tell us a little about you and how you'll spread the word. It takes two minutes." },
  { title: "Get your code", body: "Once approved, you get your own code (usually your name) and ready-made links for STC's programmes." },
  { title: "Share it", body: "Post your link, send it on WhatsApp, or tell people your code to type in when they sign up." },
  { title: "Earn", body: "When someone who used your code makes their first payment, you earn your bonus. STC pays you directly." },
];

const FAQ = [
  {
    q: "Do I need an account or a dashboard?",
    a: "No. You don't log in anywhere. We email you each time you earn, and you get a private page link that shows who signed up with your code and what you've earned.",
  },
  {
    q: "When do I earn?",
    a: "When a person who signed up with your code or link makes their first payment for a class, course or programme. Signing up alone doesn't earn a bonus, so it's fair for everyone.",
  },
  {
    q: "How much do I earn, and how am I paid?",
    a: "Your bonus is agreed with you when you're approved - a share of the first payment or a fixed amount for each paying sign-up. STC pays you directly and emails you when it has.",
  },
  {
    q: "Which programmes can I promote?",
    a: "Any of them. Your code works on every STC page, and we send you links for current programmes, like a specific course's page. The site remembers your code for 30 days after someone opens your link.",
  },
  {
    q: "What if I want to do more with STC?",
    a: "Agents who become real partners can get a full STC login with the Refer & Earn dashboard. Your code, sign-ups and unpaid earnings move across with you.",
  },
];

const PERKS = [
  { icon: Link2, text: "Your own code and links for any programme" },
  { icon: Mail, text: "An email every time you earn" },
  { icon: BadgeCheck, text: "A private page with your sign-ups and earnings" },
  { icon: Wallet, text: "Paid directly by STC" },
];

// Public page for STC Agents (stcbe api/agent): what it is, and the application form.
export default function AgentsPage() {
  return (
    <main className="flex-1">
      <section className="bg-stc-deep text-white">
        <div className="stc-container grid gap-12 pb-20 pt-16 md:grid-cols-12 md:pt-24">
          <div className="md:col-span-7" data-reveal>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-stc-cyan">STC Agents</p>
            <h1 className="text-4xl font-bold leading-[1.05] sm:text-5xl md:text-6xl [text-wrap:balance]">Share STC with people you know. Earn when they start learning.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">
              Parents, teachers, community leaders, creators: if people ask you where to find good tutors or courses, point them to STC with your own code, and earn a bonus on
              their first payment.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#apply"
                className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-stc-cyan px-6 py-3 font-semibold text-stc-deep transition-colors duration-200 hover:bg-white whitespace-nowrap"
              >
                Apply to become an agent
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
              </a>
              <a href="#how" className="inline-flex min-h-12 items-center rounded-full border border-white/40 px-6 py-3 font-semibold text-white transition-colors duration-200 hover:border-white hover:bg-white/15 whitespace-nowrap">
                How it works
              </a>
            </div>
          </div>

          {/* What an agent link looks like - the actual thing they will share. */}
          <figure className="self-end md:col-span-5" data-reveal>
            <div className="rounded-2xl bg-white/[0.07] p-6 ring-1 ring-white/15">
              <p className="text-xs uppercase tracking-[0.18em] text-white/60">Your link</p>
              <p className="mt-3 break-all font-mono text-lg leading-relaxed sm:text-xl">
                <span className="text-white/60">stctutors.com/go/aicourse?ref=</span>
                <span className="rounded-md bg-stc-cyan px-1.5 py-0.5 font-semibold text-stc-deep">TUNDE</span>
              </p>
              <ul className="mt-6 space-y-3 text-sm text-white/80">
                <li className="flex gap-3">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-stc-cyan" aria-hidden="true" />
                  <span>
                    <strong className="text-white">TUNDE</strong> is your code: your name, or one you choose.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-stc-cyan" aria-hidden="true" />
                  It works on any STC page or programme.
                </li>
                <li className="flex gap-3">
                  <MessageCircle className="mt-0.5 size-4 shrink-0 text-stc-cyan" aria-hidden="true" />
                  No link? People type your code in the &quot;Referral code&quot; box when they sign up.
                </li>
              </ul>
            </div>
          </figure>
        </div>
      </section>

      <section id="how" className="scroll-mt-20 stc-container py-20">
        <div className="grid gap-10 md:grid-cols-12">
          <h2 className="text-3xl font-bold md:col-span-4 sm:text-4xl" data-reveal>
            How it works
          </h2>
          <ol className="grid gap-8 sm:grid-cols-2 md:col-span-8" data-reveal-stagger>
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t-2 border-stc-royal pt-4 dark:border-stc-cyan">
                <span className="text-sm font-semibold tabular-nums text-stc-accent">0{i + 1}</span>
                <h3 className="mt-1 text-xl font-semibold">{s.title}</h3>
                <p className="mt-1 text-stc-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-stc-surface py-20">
        <div className="stc-container grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4" data-reveal>
            <h2 className="text-3xl font-bold sm:text-4xl">Questions</h2>
            <ul className="mt-8 space-y-4" data-reveal-stagger>
              {PERKS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-stc-ink">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-stc-cyan-soft text-stc-accent">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <div className="divide-y divide-stc-border md:col-span-8" data-reveal-stagger>
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="transition-colors duration-200 hover:text-stc-accent flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                  {f.q}
                  <span className="text-2xl leading-none text-stc-accent transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl text-stc-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="apply" className="scroll-mt-20 stc-container grid gap-10 py-20 md:grid-cols-12">
        <div className="md:col-span-4" data-reveal>
          <h2 className="text-3xl font-bold sm:text-4xl">Apply</h2>
          <p className="mt-3 text-stc-muted">We read every application. If it&apos;s a fit, you&apos;ll get your code and links by email, usually within a few working days.</p>
        </div>
        <div className="md:col-span-8" data-reveal>
          <AgentApplyForm />
        </div>
      </section>
    </main>
  );
}
