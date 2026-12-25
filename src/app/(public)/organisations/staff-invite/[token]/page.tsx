import type { Metadata } from "next";
import StaffInviteForm from "./StaffInviteForm";

export const metadata: Metadata = { title: "Join as organisation staff | STC Tutors", robots: { index: false, follow: false } };

export default async function StaffInvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <main className="min-h-[70vh] bg-stc-bg px-5 py-16">
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-stc-ink md:text-4xl">Set up your staff account</h1>
        <StaffInviteForm token={decodeURIComponent(token)} />
      </div>
    </main>
  );
}
