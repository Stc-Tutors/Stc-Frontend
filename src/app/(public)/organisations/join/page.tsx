import type { Metadata } from "next";
import { GetOrgModuleMenuAction } from "@/server/organization";
import OrgJoinForm from "./OrgJoinForm";
import { orgBody, orgDisplay } from "@/components/org/fonts";
import OrgMotion from "@/components/org/OrgMotion";

export const metadata: Metadata = {
  title: "Run your tutoring service on STC Tutors",
  description: "Organisations and independent tutors: get your own page, classes, scheduling and payments on STC Tutors. Pick what you need and see your revenue share instantly.",
};

export default async function OrgJoinPage() {
  const [menuRes] = await GetOrgModuleMenuAction();
  const menu = menuRes?.data ?? null;

  return (
    <OrgMotion className={`${orgDisplay.variable} ${orgBody.variable} min-h-screen bg-[#FAFAF7] text-slate-800 [font-family:var(--font-org-body)]`}>
      <section data-reveal className="bg-stc-royal text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 pb-28 pt-16 md:grid-cols-12 md:pt-24">
          <div className="md:col-span-8" data-reveal>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-amber-300">For tutoring organisations and independent tutors</p>
            <h1 className="text-4xl font-bold leading-[1.05] tracking-tight [font-family:var(--font-org-display)] sm:text-5xl md:text-6xl [text-wrap:balance]">
              Run your tutoring service on STC.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85">
              Your own page, classes, scheduling and payment collection - on the platform STC already runs. Choose the extras you want and see straight away what you keep.
            </p>
          </div>
        </div>
      </section>
      <div className="mx-auto -mt-16 max-w-6xl px-5 pb-24">
        <OrgJoinForm menu={menu} />
      </div>
    </OrgMotion>
  );
}
