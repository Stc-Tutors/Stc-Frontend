import type { Metadata } from "next";
import Link from "next/link";
import { MoveLeft } from "lucide-react";
import TutorApplicationStatusView from "@/components/tutor-application-status";

export const metadata: Metadata = { title: "Your tutor application" };

// Applicant-facing status check + support messaging, reached after
// submitting the tutor registration wizard. The applicant can't log in
// normally until APPROVED (see auth.service.ts), so this is backed by a
// separate status token, not a session - see tutor-application-context.tsx.
export default function TutorApplicationStatusPage() {
  return (
    <div className="min-h-svh bg-gray-50 flex flex-col">
      <div className="p-6">
        <Link
          href="/"
          className="text-blue-600 dark:text-sky-300 underline underline-offset-4 hover:text-blue-600 transition-colors duration-200 flex items-center whitespace-nowrap"
        >
          <MoveLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Link>
      </div>
      <div className="flex-1 px-6 pb-12">
        <TutorApplicationStatusView />
      </div>
    </div>
  );
}
