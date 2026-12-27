"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const CallToAction = () => {
  return (
    <section className="bg-stc-bg px-6 py-20 lg:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 rounded-3xl bg-stc-royal p-8 text-white sm:p-12 lg:flex-row lg:items-end lg:justify-between lg:p-16" data-reveal>
        <div className="max-w-2xl">
          <h2 className="text-4xl font-bold leading-[1.08] sm:text-5xl">
            Ready to join the <span className="text-stc-cyan">STC community?</span>
          </h2>
          <p className="mt-4 text-lg text-white/85">Take the first step toward quality virtual learning with vetted tutors.</p>
        </div>
        <Link
          href="/enroll"
          className="group inline-flex min-h-12 shrink-0 items-center gap-2 self-start rounded-full bg-stc-cyan px-8 py-3 font-semibold text-stc-deep transition-colors duration-200 hover:bg-white lg:self-auto whitespace-nowrap"
        >
          Enrol today
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
        </Link>
      </div>
    </section>
  );
};

export default CallToAction;
