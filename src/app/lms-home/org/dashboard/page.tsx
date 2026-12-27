"use client";

import Link from "next/link";
import { ArrowRight, ExternalLink, FileText, LayoutTemplate, Loader2, MessageSquare, PieChart } from "lucide-react";
import { useMyOrganization } from "@/components/org/useMyOrganization";
import OrgStatusBanner from "@/components/org/OrgStatusBanner";
import OrgAgreementCard from "@/components/org/OrgAgreementCard";
import OrgLeaveNotice from "@/components/org/OrgLeaveNotice";
import { useUser } from "@/contexts/user-context";
import { canOpen, isOrgOwner } from "@/components/org/org-access";

export default function OrgDashboardPage() {
  const { data, error, loading, reload } = useMyOrganization();
  const { user } = useUser();
  const owner = isOrgOwner(user);
  const seesMoney = canOpen(user, "STATEMENTS");
  if (loading && !data) return <Loader2 className="mx-auto mt-20 size-8 animate-spin text-gray-400" aria-label="Loading" />;
  if (error || !data) return <p className="text-red-600">{error}</p>;
  const { organization: org, currentShare, pendingContent, pendingModules, history } = data;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-gray-500">{org.kind === "INDIVIDUAL" ? "Independent tutor" : "Organisation"}</p>
          <h1 className="text-2xl font-bold text-gray-900">{org.name}</h1>
        </div>
        {org.status === "APPROVED" && Object.keys(org.liveContent ?? {}).length > 0 && (
          <a href={`/o/${org.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline whitespace-nowrap">
            View your live page <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        )}
      </div>

      <OrgStatusBanner org={org} />

      {/* Agreements and leaving STC are the owner's alone (their API is owner-only). */}
      {owner && <OrgAgreementCard inForceId={org.agreement} modules={data.settings.modules} onChanged={reload} />}

      {owner && <OrgLeaveNotice org={org} onChanged={reload} />}

      {(data.accountManager || org.activeModules.length > 0) && (
        <div className="grid gap-4 md:grid-cols-3">
          {data.accountManager && (
            <div className="rounded-2xl border bg-white p-5">
              <p className="text-sm text-gray-500">Your STC account manager</p>
              <p className="mt-1 text-lg font-semibold text-gray-900">{data.accountManager.name}</p>
              <Link href="/lms-home/org/messages" className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 whitespace-nowrap">
                <MessageSquare className="size-4" aria-hidden="true" /> Message
              </Link>
            </div>
          )}
          {org.activeModules.length > 0 && (
            <div className={`rounded-2xl border bg-white p-5 ${data.accountManager ? "md:col-span-2" : "md:col-span-3"}`}>
              <p className="font-semibold text-gray-900">What you have from STC</p>
              <p className="text-xs text-gray-500">Each is switched on from the date shown.</p>
              <ul className="mt-2 grid gap-1.5 text-sm sm:grid-cols-2">
                {org.activeModules.map((k) => (
                  <li key={k} className="flex justify-between gap-3 rounded-md bg-gray-50 px-3 py-1.5">
                    <span>{data.settings.modules.find((m) => m.key === k)?.label ?? k}</span>
                    <span className="text-gray-500">{org.moduleSince?.[k] ? new Date(org.moduleSince[k]!).toLocaleDateString() : ""}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {seesMoney && <div className="rounded-2xl bg-blue-600 p-6 text-white md:col-span-1">
          {data.pricing?.model === "FLAT_PLAN" && !org.agreement ? (
            <>
              <p className="text-sm text-white/75">Monthly plan · you keep</p>
              <p className="text-5xl font-bold tabular-nums">100%</p>
              <p className="mt-2 text-sm text-white/75">
                of what your own families pay, less the payment fee. Families STC refers to you carry STC&apos;s {data.pricing.rates?.stcReferredPercent ?? 30}% share.{" "}
                <Link href="/lms-home/org/modules" className="underline whitespace-nowrap">
                  Your plan and invoices
                </Link>
              </p>
            </>
          ) : data.pricing?.model === "REVENUE_SHARE" && data.pricing.rates && !org.agreement ? (
            <>
              <p className="text-sm text-white/75">Revenue share · you keep</p>
              <p className="text-5xl font-bold tabular-nums">
                {Math.min(100 - data.pricing.rates.ownNgnPercent, 100 - data.pricing.rates.ownOtherPercent)}-{Math.max(100 - data.pricing.rates.ownNgnPercent, 100 - data.pricing.rates.ownOtherPercent)}%
              </p>
              <p className="mt-2 text-sm text-white/75">
                of payments from your own families, depending on the currency ({100 - data.pricing.rates.stcReferredPercent}% from families STC refers to you). STC&apos;s share has a small minimum on each payment, plus {data.pricing.vatPercent}% VAT. Your statement shows the exact share on every payment.
              </p>
            </>
          ) : (
            <>
              <p className="text-sm text-white/75">You keep</p>
              <p className="text-5xl font-bold tabular-nums">{currentShare.orgSharePercent}%</p>
              <p className="mt-2 text-sm text-white/75">STC&apos;s share: {org.stcSharePercent}% of each payment from your families.</p>
            </>
          )}
          <p className="mt-3 border-t border-white/15 pt-3 text-sm text-white/75">
            Marketplace: your families can buy{" "}
            {{ ORG_ONLY: "only your own tutors' courses", STC_ONLY: "only STC's courses", BOTH: "your tutors' courses and STC's" }[org.marketplaceScope ?? "ORG_ONLY"]}. STC sets this - ask us to change it.
          </p>
        </div>}
        <div className={`space-y-3 rounded-2xl border bg-white p-6 ${seesMoney ? "md:col-span-2" : "md:col-span-3"}`}>
          <h2 className="font-semibold text-gray-900">Waiting for STC</h2>
          {!pendingContent && !pendingModules && <p className="text-sm text-gray-500">Nothing waiting for review.</p>}
          {pendingContent && (
            <Link href="/lms-home/org/page-editor" className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50">
              <span className="flex items-center gap-2 text-sm">
                <LayoutTemplate className="size-4 text-amber-600" aria-hidden="true" /> Page changes sent {new Date(pendingContent.updatedAt).toLocaleDateString()}
              </span>
              <ArrowRight className="size-4 text-gray-400" aria-hidden="true" />
            </Link>
          )}
          {pendingModules && owner && (
            <Link href="/lms-home/org/modules" className="flex items-center justify-between rounded-lg border p-3 hover:bg-gray-50">
              <span className="flex items-center gap-2 text-sm">
                <PieChart className="size-4 text-amber-600" aria-hidden="true" /> Module change: STC&apos;s share {org.stcSharePercent}% → {String((pendingModules.proposed as { stcSharePercent?: number }).stcSharePercent)}%
              </span>
              <ArrowRight className="size-4 text-gray-400" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { href: "/lms-home/org/page-editor", icon: LayoutTemplate, title: "Edit your page", text: "Every change is reviewed by STC before it goes live." },
          data.pricing?.model === "FLAT_PLAN" || data.pricing?.model === "REVENUE_SHARE" || org.agreement
            ? { href: "/lms-home/org/modules", icon: PieChart, title: "Pricing & share", text: "How you pay STC, your plan and its invoices." }
            : { href: "/lms-home/org/modules", icon: PieChart, title: "Choose modules", text: "Pick what you want from STC and see your share update." },
          { href: "/lms-home/org/statement", icon: FileText, title: "Monthly statement", text: "What your families paid and how it splits." },
        ]
          .filter((card) => canOpen(user, card.href.endsWith("/page-editor") ? "PAGE" : card.href.endsWith("/statement") ? "STATEMENTS" : "OWNER"))
          .map(({ href, icon: Icon, title, text }) => (
          <Link key={href} href={href} className="group rounded-2xl border bg-white p-5 transition-[translate] hover:-translate-y-0.5 motion-reduce:transition-none hover:shadow-md">
            <Icon className="mb-3 size-6 text-blue-600" aria-hidden="true" />
            <p className="font-semibold text-gray-900">{title}</p>
            <p className="mt-1 text-sm text-gray-600">{text}</p>
          </Link>
        ))}
      </div>

      {history.length > 0 && (
        <div className="rounded-2xl border bg-white p-6">
          <h2 className="mb-3 font-semibold text-gray-900">Recent decisions</h2>
          <ul className="divide-y text-sm">
            {history.map((h) => (
              <li key={h.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2">
                <span>
                  {h.type === "CONTENT" ? "Page changes" : "Module change"} -{" "}
                  <span className={h.status === "APPROVED" ? "text-emerald-700" : h.status === "REJECTED" ? "text-red-700" : "text-gray-500"}>{h.status.toLowerCase()}</span>
                  {h.reviewNote ? <span className="text-gray-500"> · {h.reviewNote}</span> : null}
                </span>
                <span className="text-gray-400">{new Date(h.updatedAt).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
