'use client'

import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { GuardianConsentResendAction, ResendVerificationAction, SigninAction } from "@/server/auth";
import { ToastError, ToastSuccess } from "../ui/custom/toast";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { PasswordInput } from "../ui/custom/password-input";
import { ROUTES } from "@/config/routes";
import { UserRole } from "@/types/user";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { clearClientCache } from "@/lib/client-cache";
import { useRouter, useSearchParams } from "next/navigation";


const formSchema = z.object({
  // Holds either an email address or a Student ID, depending on the toggle
  // below - the backend's LoginDto branches on which shape it's given, so
  // format validation for the email case happens there rather than here.
  identifier: z.string().min(1, { message: "This field is required" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters long" }),
});

// Same storage keys tutor-application-context.tsx and
// tutor-application-status.tsx already read from - writing to them here
// lets those pages resume exactly as if the tutor had never left the
// browser, just now reachable via a real login instead of only surviving
// in localStorage across a refresh.
const DRAFT_STORAGE_KEY = "stc_tutor_application_draft";
const STATUS_STORAGE_KEY = "stc_tutor_application_status";

const ROLE_DASHBOARD: Record<UserRole, string> = {
  [UserRole.STUDENT]: "/lms-home/student/dashboard",
  [UserRole.TUTOR]: "/lms-home/tutor/dashboard",
  [UserRole.PARENT]: "/lms-home/parent/dashboard",
  [UserRole.HOD]: "/lms-home/admin/dashboard",
  [UserRole.STC_ADMIN]: "/lms-home/admin/dashboard",
  [UserRole.TUTOR_ADMIN]: "/lms-home/admin/dashboard",
  [UserRole.SUPER_ADMIN]: "/lms-home/admin/dashboard",
  [UserRole.ALMIGHTY_ADMIN]: "/lms-home/admin/dashboard",
  [UserRole.ORG_OWNER]: "/lms-home/org/dashboard",
  [UserRole.ORG_STAFF]: "/lms-home/org/dashboard",
};

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const service = searchParams.get("service");
  // Only ever a path on this site (e.g. back to a parent-confirmation link).
  const nextParam = searchParams.get("next");
  const next = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : null;
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [consentPendingEmail, setConsentPendingEmail] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);
  const [loginMethod, setLoginMethod] = useState<"email" | "studentId">("email");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      // Carried over from a signup attempt against an email that already
      // has an account (see register-form.tsx) - saves retyping it here.
      identifier: searchParams.get("email") ?? "",
      password: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setUnverifiedEmail(null);
    setConsentPendingEmail(null);
    // Anything without an "@" is a Student ID, whichever option is ticked - children often type their ID into the email box.
    const identifier = data.identifier.trim();
    const asStudentId = loginMethod === "studentId" || !identifier.includes("@");
    const [res, error] = await SigninAction(
      asStudentId ? { studentId: identifier.replace(/\s+/g, "").toUpperCase(), password: data.password } : { email: identifier, password: data.password }
    );

    if (res?.data) {
      // Whatever an earlier person in this tab left cached (persisted session,
      // children, wallet...) must not be painted for the person who just signed in.
      clearClientCache();
      const { tutorApplicationStatus, tutorApplicationId, draftToken, statusToken } = res.data;

      if (tutorApplicationStatus === "DRAFT" && draftToken && tutorApplicationId) {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ applicationId: tutorApplicationId, draftToken }));
        ToastSuccess("Welcome back - let's continue your application.");
        router.push("/auth/apply-tutor");
        return;
      }

      // Any submitted application: the status page shows where it stands and lets them message the team.
      if (statusToken && tutorApplicationId) {
        localStorage.setItem(STATUS_STORAGE_KEY, JSON.stringify({ applicationId: tutorApplicationId, statusToken }));
        ToastSuccess(tutorApplicationStatus === "NEEDS_MORE_INFO" ? "Welcome back - our team needs a bit more from you." : "Welcome back - here's where your application stands.");
        router.push("/auth/tutor-application-status");
        return;
      }

      ToastSuccess(res.message);
      const role = res.data.user.role;
      const canEnroll = role === UserRole.STUDENT || role === UserRole.PARENT;
      router.push(
        next ? next : service && canEnroll ? `/dashboard/enroll?service=${service}` : ROLE_DASHBOARD[role] ?? ROUTES.DASHBOARD.HOME
      );
    }
    if (error) {
      if (error === "EMAIL_NOT_VERIFIED") {
        setUnverifiedEmail(data.identifier);
        ToastError("Please verify your email before logging in.");
      } else if (error === "PARENT_CONSENT_PENDING") {
        setConsentPendingEmail(data.identifier);
        ToastError("Your parent or guardian still needs to confirm your account. Check that the email we sent them, or send it again below.");
      } else if (error === "ACCOUNT_PENDING_APPROVAL") {
        ToastError("Your tutor application is still under review. We'll email you once it's decided.");
      } else if (error === "ACCOUNT_SUSPENDED") {
        ToastError("This account has been suspended. Contact support if you think this is a mistake.");
      } else if (error === "ACCOUNT_DEACTIVATED") {
        ToastError("This account has been deactivated. Contact support if you think this is a mistake.");
      } else if (error === "TENANT_INACTIVE") {
        ToastError("This organisation's account is no longer active. Contact support for help.");
      } else {
        ToastError(error);
      }
      if (process.env.NODE_ENV === "development") {
        console.error("Login error:", error);
      }
    }
  }

  const handleResend = async () => {
    if (!unverifiedEmail) return;
    setIsResending(true);
    const [res, error] = await ResendVerificationAction(unverifiedEmail);
    setIsResending(false);
    if (res) ToastSuccess(res.message);
    if (error) ToastError(error);
  };

  const handleResendConsent = async () => {
    if (!consentPendingEmail) return;
    setIsResending(true);
    const [res, error] = await GuardianConsentResendAction(consentPendingEmail);
    setIsResending(false);
    if (res) ToastSuccess(res.message);
    if (error) ToastError(error);
  };

  return (
    <Form {...form}>
      <form method="post" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              checked={loginMethod === "email"}
              onChange={() => {
                setLoginMethod("email");
                form.setValue("identifier", "");
              }}
            />
            Email
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              checked={loginMethod === "studentId"}
              onChange={() => {
                setLoginMethod("studentId");
                form.setValue("identifier", "");
              }}
            />
            Student ID
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <FormField
            control={form.control}
            name="identifier"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{loginMethod === "studentId" ? "Student ID" : "Email"}</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    // Plain text either way, so a Student ID typed here isn't blocked by the browser's email check.
                    type="text"
                    inputMode={loginMethod === "studentId" ? "text" : "email"}
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder={loginMethod === "studentId" ? "e.g. STC-2026-0041" : "Enter your email"}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem className="relative">
                <FormLabel>Password</FormLabel>

                <FormControl>
                  <PasswordInput {...field} placeholder="Enter your password" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {unverifiedEmail && (
          <div className="text-sm bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-md p-3 flex items-center justify-between gap-2">
            <span>Your email isn&apos;t verified yet.</span>
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="underline underline-offset-4 font-medium disabled:opacity-50"
            >
              {isResending ? "Sending..." : "Resend email"}
            </button>
          </div>
        )}

        {consentPendingEmail && (
          <div className="text-sm bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-md p-3 flex items-center justify-between gap-2">
            <span>Waiting for your parent or guardian to confirm your account.</span>
            <button
              type="button"
              onClick={handleResendConsent}
              disabled={isResending}
              className="underline underline-offset-4 font-medium disabled:opacity-50"
            >
              {isResending ? "Sending..." : "Send the link again"}
            </button>
          </div>
        )}

        <div className="text-right">
          <Link
            href={ROUTES.AUTH.FORGOT_PASSWORD}
            className="underline text-xs underline-offset-4">
            Forgot password?
          </Link>
        </div>

        <Button disabled={form.formState.isSubmitting} type="submit" className="w-full">
          {form.formState.isSubmitting && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          Login
        </Button>

      </form>

      <div className="text-center text-sm mt-4 space-y-1">
        <p>
          Don&apos;t have an account?{" "}
          <Link href={service ? `/enroll?service=${encodeURIComponent(service)}` : "/enroll"} className="underline underline-offset-4 whitespace-nowrap">
            Enrol now
          </Link>
        </p>
        <p>
          Want to teach with us?{" "}
          <Link href="/auth/apply-tutor" className="underline underline-offset-4 whitespace-nowrap">
            Apply as a tutor
          </Link>
        </p>
      </div>
    </Form>
  )
}
