import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, UserRound } from "lucide-react";
import { GetOrgDirectoryAction } from "@/reads/organization";

export const metadata: Metadata = {
  title: { absolute: "Tutoring services on STC Tutors" },
  description: "Schools, tuition centres and independent tutors teaching on STC Tutors - vetted tutors, live classes and secure payments.",
};

// Rebuilt now and then, so a newly listed organisation appears without a deploy.
export const revalidate = 600;

// The organisations with STC-sponsored marketing: STC's public directory of tutoring services that teach on the platform.
export default async function TutoringServicesPage() {
  const [res] = await GetOrgDirectoryAction();
  const orgs = res?.data ?? [];
  return (
    <main className="min-h-svh bg-stc-bg">
      <section className="bg-stc-royal text-white">
        <div className="stc-container pb-16 pt-16 md:pt-24">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-stc-cyan">Directory</p>
          <h1 className="max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl [text-wrap:balance]">Tutoring services on STC</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/85">
            Schools, tuition centres and independent tutors that teach on STC Tutors. Every tutor is vetted by STC, and classes, schedules and payments run on STC.
          </p>
        </div>
      </section>

      <section className="stc-container py-16">
        {orgs.length === 0 ? (
          <p className="rounded-2xl border border-stc-border bg-white p-10 text-center text-stc-muted">No tutoring services are listed yet.</p>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {orgs.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/o/${o.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stc-border bg-white transition-[translate] hover:-translate-y-0.5 motion-reduce:transition-none duration-200 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <div className="relative aspect-[16/9] w-full" style={{ backgroundColor: o.primaryColor ?? "#1800ad" }}>
                    {o.imageUrl ? (
                      <Image src={o.imageUrl} alt="" fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-white/80">
                        {o.kind === "INDIVIDUAL" ? <UserRound className="size-10" aria-hidden="true" /> : <Building2 className="size-10" aria-hidden="true" />}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <div className="flex items-center gap-3">
                      {o.logoUrl && (
                        // Organisation logo from our own uploads.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={o.logoUrl} alt="" loading="lazy" decoding="async" className="h-8 w-auto max-w-24 object-contain" />
                      )}
                      <h2 className="text-lg font-semibold text-stc-ink">{o.name}</h2>
                    </div>
                    <p className="text-xs font-medium uppercase tracking-wide text-stc-muted">{o.kind === "INDIVIDUAL" ? "Independent tutor" : "Organisation"}</p>
                    {o.summary && <p className="line-clamp-3 text-sm text-stc-muted">{o.summary}</p>}
                    {o.subjects.length > 0 && <p className="text-sm text-stc-ink">{o.subjects.join(" · ")}</p>}
                    <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-stc-royal">
                      Visit their page <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-12 text-sm text-stc-muted">
          Run a tutoring service?{" "}
          <Link href="/organisations" className="font-semibold text-stc-royal underline-offset-2 hover:underline whitespace-nowrap">
            Teach on STC Tutors
          </Link>
        </p>
      </section>
    </main>
  );
}
