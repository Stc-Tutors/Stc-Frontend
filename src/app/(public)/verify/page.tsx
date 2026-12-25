import type { Metadata } from "next";
import VerifyForm from "./VerifyForm";

export const metadata: Metadata = {
  title: "Check a certificate | STC Tutors",
  description: "Check that a certificate of completion from STC Tutors is genuine.",
};

export default function VerifyIndexPage() {
  return (
    <main className="min-h-[70vh] bg-stc-bg px-5 py-20">
      <div className="mx-auto max-w-2xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-stc-accent">Certificates</p>
        <h1 className="text-4xl font-bold tracking-tight text-stc-ink md:text-5xl">Check a certificate</h1>
        <p className="mt-4 text-lg text-stc-muted">Every STC Tutors certificate has a code at the bottom, like STC-7K2M-9QXD. Enter it to see whether it is genuine.</p>
        <div className="mt-8">
          <VerifyForm />
        </div>
      </div>
    </main>
  );
}
