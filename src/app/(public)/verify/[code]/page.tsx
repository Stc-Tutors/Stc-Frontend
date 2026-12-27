import type { Metadata } from "next";
import { BadgeCheck, ShieldAlert, ShieldX } from "lucide-react";
import { VerifyCertificateAction } from "@/server/certificate";
import VerifyForm from "../VerifyForm";

export const metadata: Metadata = {
  title: "Certificate check",
  robots: { index: false, follow: false },
};

const day = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default async function VerifyCodePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [res] = await VerifyCertificateAction(decodeURIComponent(code));
  const cert = res?.success ? res.data : null;

  return (
    <main className="min-h-[70svh] bg-stc-bg px-5 py-20">
      <div className="mx-auto max-w-2xl space-y-8">
        {!cert ? (
          <section className="rounded-3xl border border-stc-border bg-white p-8">
            <ShieldX className="size-10 text-red-600" aria-hidden="true" />
            <h1 className="mt-4 text-3xl font-bold text-stc-ink">No certificate has this code</h1>
            <p className="mt-3 text-stc-muted">Check the code on the certificate and try again. If it still isn&apos;t found, the certificate was not issued by STC Tutors.</p>
          </section>
        ) : cert.valid ? (
          <section className="rounded-3xl border-2 border-emerald-600 bg-white p-8">
            <BadgeCheck className="size-10 text-emerald-600" aria-hidden="true" />
            <h1 className="mt-4 text-3xl font-bold text-stc-ink">This certificate is genuine</h1>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <Row label="Awarded to" value={cert.learnerName} />
              <Row label="For" value={cert.serviceName && cert.serviceName !== cert.title ? `${cert.title} (${cert.serviceName})` : cert.title} />
              <Row label="Completed" value={day(cert.completedOn)} />
              <Row label="Issued" value={day(cert.issuedOn)} />
              {cert.organizationName && <Row label="With" value={cert.organizationName} />}
              <Row label="Code" value={cert.code} mono />
            </dl>
          </section>
        ) : (
          <section className="rounded-3xl border-2 border-amber-500 bg-white p-8">
            <ShieldAlert className="size-10 text-amber-600" aria-hidden="true" />
            <h1 className="mt-4 text-3xl font-bold text-stc-ink">This certificate was withdrawn</h1>
            <p className="mt-3 text-stc-muted">
              Certificate <span className="font-mono">{cert.code}</span> for {cert.title} was issued by STC Tutors but withdrawn{cert.withdrawnOn ? ` on ${day(cert.withdrawnOn)}` : ""}. It is no longer valid.
            </p>
          </section>
        )}
        <div>
          <p className="mb-3 text-sm font-medium text-stc-muted">Check another code</p>
          <VerifyForm />
        </div>
      </div>
    </main>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-sm text-stc-muted">{label}</dt>
      <dd className={`text-lg font-semibold text-stc-ink ${mono ? "font-mono" : ""}`}>{value}</dd>
    </div>
  );
}
