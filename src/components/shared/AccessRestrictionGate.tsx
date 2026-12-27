"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, MailCheck, WifiOff } from "lucide-react";
import ResendVerificationButton from "@/components/shared/ResendVerificationButton";
import BrandLogo from "@/components/shared/BrandLogo";
import LogoutButton from "@/components/shared/LogoutButton";
import { useUser } from "@/contexts/user-context";

// After this long without an answer the gate stops waiting and lets the page
// render. The restrictions come from the same request as the session, so this is
// only ever reached on a very slow or stalled connection - and a blank spinner
// forever is worse than showing the app: the server still rejects anything an
// account isn't allowed to do.
const GIVE_UP_WAITING_MS = 4000;

// Real enforcement for the admin "Subscription Management" pause modal:
// blocks the entire LMS UI for this role when a relevant subscription
// (the account's own, or - for a STUDENT - whichever parent account pays)
// is paused with the matching restriction flag. The restrictions arrive with the
// session in a single request (see SessionBootstrap); every data-fetching action
// underneath still requires a valid JWT, so this is a real UX block, not just a
// suggestion, though it isn't a substitute for server-side gating of individual
// endpoints.
//
// It used to make its own request and render nothing but a spinner until that
// one resolved, with no failure handling - so on a phone, a slow or dropped
// request left the whole dashboard permanently blank behind a spinner.
export default function AccessRestrictionGate({
  role,
  children,
}: {
  role: "STUDENT" | "PARENT";
  children: React.ReactNode;
}) {
  const { user, isLoading, restrictions, sessionError, retrySession } = useUser();
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setGaveUp(true), GIVE_UP_WAITING_MS);
    return () => clearTimeout(timer);
  }, [isLoading]);

  // Nothing cached and the session request failed (offline, API waking up):
  // say so and offer a retry instead of showing an empty page.
  if (!user && sessionError) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center bg-gray-100 px-6 text-center">
        <BrandLogo width={120} height={40} className="object-contain mb-8" />
        <div className="bg-white rounded-2xl shadow p-8 max-w-md space-y-4">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <WifiOff className="size-6" />
          </div>
          <h1 className="text-lg font-bold text-gray-900">Can&apos;t reach the server</h1>
          <p className="text-sm text-gray-600">Check your connection - we&apos;ll keep trying. You can also try again now.</p>
          <button
            type="button"
            onClick={retrySession}
            className="inline-block bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-gray-800 whitespace-nowrap"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (isLoading && !gaveUp) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-gray-100" role="status" aria-label="Loading">
        <div className="size-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Signed up on the enrolment page (/enroll) and hasn't clicked the email link yet: the server answers EMAIL_NOT_VERIFIED for
  // everything here except enrolling and paying (see stcbe's unverified-lock.ts), so say what to do instead of showing empty pages.
  if (user && user.email && user.emailVerified === false) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center bg-gray-100 px-6 text-center">
        <BrandLogo width={120} height={40} className="object-contain mb-8" />
        <div className="bg-white rounded-2xl shadow p-8 max-w-md space-y-4">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <MailCheck className="size-6" />
          </div>
          <h1 className="text-lg font-bold text-gray-900">Verify your email to open your dashboard</h1>
          <p className="text-sm text-gray-600">
            We sent a link to <span className="font-medium">{user.email}</span>. Click it, then come back here.
          </p>
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={retrySession}
              className="inline-block bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-gray-800 whitespace-nowrap"
            >
              I&apos;ve verified it
            </button>
            <ResendVerificationButton email={user.email} />
            <Link href="/enroll" className="text-sm text-gray-600 underline underline-offset-4 whitespace-nowrap">
              Continue enrolling
            </Link>
            <LogoutButton className="text-xs text-gray-500 underline underline-offset-4">Log out</LogoutButton>
          </div>
        </div>
      </div>
    );
  }

  const blocked = restrictions?.lmsAccessPaused || (role === "STUDENT" && restrictions?.studentPortalRestricted);

  if (blocked) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center bg-gray-100 px-6 text-center">
        <BrandLogo width={120} height={40} className="object-contain mb-8" />
        <div className="bg-white rounded-2xl shadow p-8 max-w-md space-y-4">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-red-50 text-red-500">
            <Lock className="size-6" />
          </div>
          <h1 className="text-lg font-bold text-gray-900">Access Paused</h1>
          <p className="text-sm text-gray-600">
            {role === "STUDENT" && restrictions?.studentPortalRestricted && !restrictions?.lmsAccessPaused
              ? "Your student portal access has been restricted by an administrator."
              : "Access to the platform has been paused by an administrator."}
            {restrictions?.reason ? ` Reason: ${restrictions.reason}` : ""}
          </p>
          <p className="text-xs text-gray-500">Please contact support or your account admin to resolve this.</p>
          <LogoutButton className="inline-block bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-gray-800 whitespace-nowrap">
            Logout
          </LogoutButton>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
