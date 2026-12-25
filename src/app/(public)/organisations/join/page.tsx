import type { Metadata } from "next";
import OrgJoinForm from "./OrgJoinForm";
import { GetPublicRevenueShareAction } from "@/server/organization";
import { keepWords, ratesFrom } from "@/lib/org-rates";

export const revalidate = 600;
import { orgBody, orgDisplay } from "@/components/org/fonts";
import OrgMotion from "@/components/org/OrgMotion";

async function loadRates() {
  const [res] = await GetPublicRevenueShareAction();
  return ratesFrom(res?.data);
}

export async function generateMetadata(): Promise<Metadata> {
  const { rates } = await loadRates();
  return {
    title: "Run your tutoring service on STC Tutors",
    description: `Organisations and independent tutors: get your own page, classes, scheduling and payments on STC Tutors. No sign-up fee: you keep ${keepWords(rates).own} of what your own families pay.`,
  };
}

export default async function OrgJoinPage() {
  const { rates, vat } = await loadRates();
  const keep = keepWords(rates);
  return (
    <OrgMotion className={`${orgDisplay.variable} ${orgBody.variable} min-h-screen bg-[#FAFAF7] text-slate-800 dark:bg-[#0f1115] [font-family:var(--font-org-body)]`}>
      <section data-reveal className="bg-stc-royal text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 pb-28 pt-16 md:grid-cols-12 md:pt-24">
          <div className="md:col-span-8" data-reveal>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-amber-300">For tutoring organisations and independent tutors</p>
            <h1 className="text-4xl font-bold leading-[1.05] tracking-tight [font-family:var(--font-org-display)] sm:text-5xl md:text-6xl [text-wrap:balance]">
              Run your tutoring service on STC.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85">
              Your own page, classes, scheduling and payment collection - on the platform STC already runs. No sign-up fee: you keep {keep.own} of what your own families pay{keep.ownLow !== keep.ownHigh ? ", depending on the currency" : ""}.
            </p>
          </div>
        </div>
      </section>
      <div className="mx-auto -mt-16 max-w-6xl px-5 pb-24">
        <p className="mb-4 text-sm text-white/90">
          New to the programme?{" "}
          <a href="/organisations" className="font-semibold underline">
            Read how it works and compare the plans
          </a>
        </p>
        <OrgJoinForm rates={rates} vat={vat} />
      </div>
    </OrgMotion>
  );
}
