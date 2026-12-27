import type { Metadata } from "next";
import Link from "next/link";
import { formatDate } from "@/lib/datetime";
import { formatMoney } from "@/lib/money";
import { type AgentStats } from "@/server/agent";
import { GetAgentStatsAction } from "@/reads/agent";
import CopyLink from "./CopyLink";

// A private link: never cached, never indexed, and no referrer sent onwards (the token is in the address).
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Your agent page",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

function deal(c: AgentStats["commission"]): string {
  return c.type === "PERCENT" ? `${c.percent}% of each person's first payment` : `${formatMoney(c.fixedAmount ?? 0, c.currency)} for each person who makes a first payment`;
}

function sum(totals: AgentStats["totals"], key: "owed" | "paid"): string {
  const parts = totals.filter((t) => t[key] > 0).map((t) => formatMoney(t[key], t.currency));
  return parts.length ? parts.join(" + ") : formatMoney(0);
}

const STATUS_TEXT = { OWED: "To be paid", PAID: "Paid", MOVED_TO_ACCOUNT: "In your account" } as const;

// An STC Agent's read-only page (stcbe api/agent getStats): their code, links, sign-ups and earnings. No login - the
// token in the link is the key, and STC can reset it.
export default async function AgentStatsPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [res, err] = await GetAgentStatsAction(token);
  const stats = res?.data;

  if (!stats) {
    return (
      <main className="mx-auto max-w-xl flex-1 px-5 py-24">
        <h1 className="text-3xl font-bold">This link doesn&apos;t work</h1>
        <p className="mt-3 text-stc-muted">{err || "It may have been replaced with a new one."} Contact STC and ask for your agent link to be sent again.</p>
        <Link href="/contact" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-stc-royal px-6 font-semibold text-white hover:bg-stc-royal-hover whitespace-nowrap">
          Contact STC
        </Link>
      </main>
    );
  }

  return (
    <main className="flex-1">
      <section className="bg-stc-deep text-white">
        <div className="stc-container grid gap-8 py-14 md:grid-cols-12 md:py-20">
          <div className="md:col-span-7">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-stc-cyan">STC Agent</p>
            <h1 className="mt-3 text-4xl font-bold sm:text-5xl">Hi {stats.name.split(" ")[0]}.</h1>
            <p className="mt-4 text-lg text-white/80">
              Your code is <span className="rounded-md bg-stc-cyan px-2 py-0.5 font-mono font-semibold text-stc-deep">{stats.code}</span>.{" "}
              {stats.onlyTargets ? "You earn when someone you bring buys one of these:" : <>You earn {deal(stats.commission)}{stats.targets?.length ? ", and on these:" : "."}</>}
            </p>
            {stats.targets?.length > 0 && (
              <ul className="mt-4 space-y-2">
                {stats.targets.map((t) => (
                  <li key={`${t.kind}-${t.label}`} className="flex flex-wrap items-baseline gap-x-3 rounded-xl bg-white/[0.07] px-4 py-3 ring-1 ring-white/15">
                    <span className="text-xs uppercase tracking-[0.14em] text-stc-cyan">{t.kind === "SERVICE" ? "Service" : t.kind === "VIDEO_COURSE" ? "Video course" : "Course"}</span>
                    <span className="font-semibold">{t.label}</span>
                    <span className="text-white/75">{deal(t.commission)}</span>
                  </li>
                ))}
              </ul>
            )}
            {stats.status === "SUSPENDED" && (
              <p className="mt-4 rounded-xl bg-white/10 p-4 text-white/90">Your code is paused at the moment, so new sign-ups aren&apos;t counted. Contact STC if you think this is a mistake.</p>
            )}
            {stats.upgraded && (
              <p className="mt-4 rounded-xl bg-white/10 p-4 text-white/90">
                Your code is now linked to your STC account. New earnings show under Refer &amp; Earn when you{" "}
                <Link href="/auth/login" className="font-semibold underline underline-offset-2">
                  log in
                </Link>
                .
              </p>
            )}
          </div>
          <dl className="grid grid-cols-2 gap-3 self-end md:col-span-5">
            <div className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/15">
              <dt className="text-sm text-white/70">Signed up</dt>
              <dd className="text-4xl font-bold tabular-nums">{stats.signupCount}</dd>
            </div>
            <div className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/15">
              <dt className="text-sm text-white/70">Paid</dt>
              <dd className="text-4xl font-bold tabular-nums">{stats.payingCount}</dd>
            </div>
            <div className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/15">
              <dt className="text-sm text-white/70">To be paid to you</dt>
              <dd className="text-xl font-bold tabular-nums">{sum(stats.totals, "owed")}</dd>
            </div>
            <div className="rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/15">
              <dt className="text-sm text-white/70">Paid to you</dt>
              <dd className="text-xl font-bold tabular-nums">{sum(stats.totals, "paid")}</dd>
            </div>
          </dl>
        </div>
      </section>

      {stats.shareLinks.length > 0 && (
        <section className="stc-container py-14">
          <h2 className="text-2xl font-bold">Your links</h2>
          <p className="mt-1 text-stc-muted">Share any of these. You can also add <span className="font-mono">?ref={stats.code}</span> to the end of any STC page address.</p>
          <ul className="mt-6 divide-y divide-stc-border rounded-2xl border border-stc-border bg-stc-surface">
            {stats.shareLinks.map((l) => (
              <li key={l.url} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="font-medium">{l.label}</p>
                  <p className="truncate font-mono text-sm text-stc-muted">{l.url}</p>
                </div>
                <CopyLink url={l.url} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="stc-container pb-20">
        <h2 className="text-2xl font-bold">People who used your code</h2>
        {stats.signups.length === 0 ? (
          <p className="mt-3 text-stc-muted">No one yet. When someone signs up with your code or link, they&apos;ll appear here.</p>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-stc-border bg-stc-surface">
            <table className="w-full text-left text-sm">
              <thead className="text-stc-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">
                    Name
                  </th>
                  <th scope="col" className="px-5 py-3 font-medium">
                    Signed up
                  </th>
                  <th scope="col" className="px-5 py-3 font-medium">
                    You earned
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stc-border">
                {stats.signups.map((s, i) => (
                  <tr key={`${s.name}-${i}`}>
                    <td className="px-5 py-3 font-medium">{s.name}</td>
                    <td className="px-5 py-3 text-stc-muted">{formatDate(s.joinedAt)}</td>
                    <td className="px-5 py-3">
                      {s.earned ? (
                        <>
                          <span className="font-semibold tabular-nums">{formatMoney(s.earned.amount, s.earned.currency)}</span>
                          <span className="ml-2 text-stc-muted">
                            {STATUS_TEXT[s.earned.status]}
                            {s.earned.status === "PAID" && s.earned.paidAt ? ` on ${formatDate(s.earned.paidAt)}` : ""}
                          </span>
                          {s.earned.for && <span className="block text-xs text-stc-muted">for {s.earned.for}</span>}
                        </>
                      ) : (
                        <span className="text-stc-muted">Not paid yet</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-6 text-sm text-stc-muted">Keep this page&apos;s link to yourself - anyone with it can see these numbers. STC can send you a new one at any time.</p>
      </section>
    </main>
  );
}
