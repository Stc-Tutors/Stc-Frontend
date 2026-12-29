"use client";

import ConsentCheckbox from "@/components/forms/consent-checkbox";
import { z } from "zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { CountrySelect, matchPlatformCountry } from "../ui/country-select";
import { PasswordInput } from "../ui/custom/password-input";
import { ToastError } from "../ui/custom/toast";
import { AcceptTermsAction } from "@/server/auth";
import { RegisterForSpecialCourseAction } from "@/server/special-course";
import { ROUTES } from "@/config/routes";
import { passwordSchema } from "@/lib/password-policy";
import { getRememberedRef } from "@/lib/referral-capture";

const formSchema = z
  .object({
    firstName: z.string().min(1, { message: "First name is required" }),
    lastName: z.string().min(1, { message: "Last name is required" }),
    email: z.string().email({ message: "Invalid email address" }),
    phone: z.string().optional(),
    countryOfResidence: z.string().min(1, { message: "Choose the country you live in" }),
    dateOfBirth: z.string().min(1, { message: "Date of birth is required" }),
    password: passwordSchema,
    confirmPassword: z.string().min(1, { message: "Confirm password is required" }),
    acceptTerms: z.boolean().refine((v) => v, { message: "Please tick the box to agree before registering" }),
  })
  .superRefine(({ confirmPassword, password, dateOfBirth }, ctx) => {
    // This link makes an account with no parent behind it, so it is for adults only (the server enforces the same).
    const dob = new Date(dateOfBirth);
    if (!Number.isNaN(dob.getTime())) {
      const now = new Date();
      let age = now.getFullYear() - dob.getFullYear();
      if (now.getMonth() < dob.getMonth() || (now.getMonth() === dob.getMonth() && now.getDate() < dob.getDate())) age -= 1;
      if (age < 18) {
        ctx.addIssue({
          code: "custom",
          message: "This link is for students aged 18 and over. If you are under 18, ask a parent or guardian to register and enrol you.",
          path: ["dateOfBirth"],
        });
      }
    }
    if (confirmPassword !== password) {
      ctx.addIssue({ code: "custom", message: "The passwords do not match", path: ["confirmPassword"] });
    }
  });

interface SpecialCourseRegisterFormProps {
  token: string;
  // Where the visitor seems to live (any spelling) - pre-fills the country, which they can change.
  country?: string | null;
  // The price above the form follows the country chosen here, and so does what they pay later.
  onCountryChange?: (country: string) => void;
  // "Continue to payment" when there is something to pay.
  submitLabel?: string;
  // The account exists and is signed in: carry on to payment on this page.
  onSignedIn: () => void | Promise<void>;
}

export default function SpecialCourseRegisterForm({ token, country, onCountryChange, submitLabel = "Register", onSignedIn }: SpecialCourseRegisterFormProps) {
  const [registered, setRegistered] = useState(false);
  const [requiresPayment, setRequiresPayment] = useState(false);
  const [existingEmail, setExistingEmail] = useState<string | null>(null);
  // Logging in brings them back to this course, ready to pay.
  const loginHref = () => `${ROUTES.AUTH.LOGIN}?next=${encodeURIComponent(`/courses/register/${token}${country ? `?country=${encodeURIComponent(country)}` : ""}`)}`;
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { firstName: "", lastName: "", email: "", phone: "", countryOfResidence: "", dateOfBirth: "", password: "", confirmPassword: "", acceptTerms: false },
  });

  useEffect(() => {
    let live = true;
    void matchPlatformCountry(country).then((c) => {
      if (live && c && !form.getValues("countryOfResidence")) form.setValue("countryOfResidence", c);
    });
    return () => {
      live = false;
    };
  }, [country, form]);

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    // acceptTerms is only the visible tick-box: the agreement itself is recorded below, once the new account is signed in.
    const { confirmPassword: _confirmPassword, acceptTerms: _acceptTerms, ...payload } = data;
    // A referral or STC Agent code from this link (?ref=TUNDE) or one remembered from an earlier shared link.
    const ref = new URLSearchParams(window.location.search).get("ref")?.trim() || getRememberedRef();
    const [res, error] = await RegisterForSpecialCourseAction(token, { ...payload, ...(ref ? { ref } : {}) });

    if (res?.data?.signedIn) {
      // Paying is refused until the agreement is recorded.
      const [, termsError] = await AcceptTermsAction();
      if (termsError) ToastError(termsError);
      await onSignedIn();
      return;
    }
    if (res) {
      setRequiresPayment(!!res.data?.requiresPayment);
      setRegistered(true);
    }
    if (error) {
      if (error.toLowerCase().includes("email already exists")) setExistingEmail(data.email);
      else ToastError(error);
    }
  };

  if (registered) {
    return (
      <div className="text-center space-y-4">
        <p className="text-sm text-gray-700">
          {requiresPayment
            ? "Account created. Check your email for a verification link, then log in and pay for this course to get access - it is not unlocked until the payment is confirmed."
            : "Account created. Check your email for a verification link, then log in to access your course."}
        </p>
        <Link href={ROUTES.AUTH.LOGIN}>
          <Button className="w-full bg-blue-600 hover:bg-blue-800 text-white">Go to log in</Button>
        </Link>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form method="post" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex flex-col gap-2">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name</FormLabel>
                <FormControl>
                  <Input {...field} type="text" placeholder="Enter your first name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input {...field} type="text" placeholder="Enter your last name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input {...field} type="email" placeholder="Enter your email" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dateOfBirth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date of birth</FormLabel>
                <FormControl>
                  <Input {...field} type="date" max={new Date().toISOString().slice(0, 10)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="countryOfResidence"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Country you live in</FormLabel>
                <CountrySelect
                  value={field.value}
                  onChange={(c) => {
                    field.onChange(c);
                    onCountryChange?.(c);
                  }}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone Number (optional)</FormLabel>
                <FormControl>
                  <Input {...field} type="tel" placeholder="Enter your phone number" />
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

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem className="relative">
                <FormLabel>Confirm Password</FormLabel>
                <FormControl>
                  <PasswordInput {...field} placeholder="Confirm your password" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="acceptTerms"
          render={({ field, fieldState }) => (
            <ConsentCheckbox kind="terms" checked={field.value} onChange={field.onChange} error={fieldState.error?.message} />
          )}
        />

        <Button
          disabled={form.formState.isSubmitting}
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-800 text-white transition-colors duration-300"
        >
          {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {submitLabel}
        </Button>
        {existingEmail && (
          <p role="alert" className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            {existingEmail} already has an account.{" "}
            <Link href={loginHref()} className="font-semibold underline">
              Log in
            </Link>{" "}
            and you&apos;ll come straight back here to finish.
          </p>
        )}
      </form>
      <div className="text-center text-sm mt-4">
        <p>
          Already have an account?{" "}
          <Link href={loginHref()} className="underline underline-offset-4 text-stcblue hover:text-blue-800 transition-colors whitespace-nowrap">
            Log In
          </Link>
        </p>
      </div>
    </Form>
  );
}
