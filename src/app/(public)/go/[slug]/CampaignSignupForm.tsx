"use client";

import { useEffect, useRef, useState } from "react";
import { getRememberedRef } from "@/lib/referral-capture";
import { useRouter } from "next/navigation";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/custom/password-input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SearchableCombobox } from "@/components/ui/searchable-combobox";
import { Button } from "@/components/ui/button";
import { AcceptTermsAction, RegisterForCampaignAction, SigninAction } from "@/server/auth";
import ConsentCheckbox from "@/components/forms/consent-checkbox";
import { EnrollAction } from "@/server/enrollment";
import { EnrollViaCampaignPageAction } from "@/server/course-enrollment";
import { InitiatePaymentAction } from "@/server/payment";
import { QuotePricingAction } from "@/server/pricing";
import { GetTaxonomyOptionsAction } from "@/server/taxonomy-option";
import { GetCurriculumChildrenAction, GetCurriculumNodeAction } from "@/server/curriculum";
import { GetCoursesAction } from "@/server/course";
import { ValidateCouponAction } from "@/server/coupon";
import { ApplyReferralCodeAction } from "@/server/referral";
import PaymentConsentModal from "@/components/payment-consent-modal";
import { isValidPassword, PASSWORD_POLICY_MESSAGE } from "@/lib/password-policy";
import { CampaignLandingPage } from "@/types/campaign-landing-page";
import { CustomFormFieldType, ICustomFormField, ITaxonomyOption, TaxonomyOptionKind } from "@/types/service-catalog";
import DynamicQuestionField, { CustomFieldValue } from "@/components/forms/dynamic-question-field";
import { CurriculumNode, CurriculumNodeType } from "@/types/curriculum";
import { StudentAgeBand, UserRole } from "@/types/user";
import { PaymentRequest } from "@/types/payment";
import { Course } from "@/types/course";
import { ROUTES } from "@/config/routes";
import { APPLY_COUPON_EVENT } from "@/lib/campaign-promo";
import { WhatsAppLink } from "./WhatsAppButtons";
import { trackMetaEvent } from "@/lib/meta-pixel";
import { LocalPriceNote, LocalFirstPrice } from "@/components/local-price-note";
import { createCheckout } from "@/lib/checkout";

interface FormState {
  parentFirstName: string;
  parentLastName: string;
  parentEmail: string;
  parentPhone: string;
  password: string;
  childFullName: string;
  childGender: string;
  // Only asked when a parent registers a child.
  childDateOfBirth: string;
  // A learner registering themselves picks an age range instead of a birth date.
  studentAgeBand: StudentAgeBand | "";
  // A student aged 16-17 registering themselves: where the parent's confirmation link goes.
  guardianEmail: string;
  countryOfResidence: string;
  primaryLanguage: string;
  couponCode: string;
  referralCode: string;
}

const EMPTY_FORM: FormState = {
  parentFirstName: "",
  parentLastName: "",
  parentEmail: "",
  parentPhone: "",
  password: "",
  childFullName: "",
  childGender: "",
  childDateOfBirth: "",
  studentAgeBand: "",
  guardianEmail: "",
  countryOfResidence: "",
  primaryLanguage: "",
  couponCode: "",
  referralCode: "",
};

// Placeholder while a price is being fetched - same footprint as the price
// line, so the form doesn't jump when it arrives.
function PriceSkeleton() {
  return <div className="h-8 w-44 rounded-md bg-gray-200 animate-pulse" role="status" aria-label="Loading price" />;
}

// Shown instead of a price when the quote request failed.
function PriceError({ onRetry, pageName }: { onRetry: () => void; pageName: string }) {
  return (
    <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 space-y-1">
      <p>We couldn&apos;t load the price just now.</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <button type="button" onClick={onRetry} className="font-semibold underline">Try again</button>
        <WhatsAppLink pageName={pageName} label="Ask us on WhatsApp" />
      </div>
    </div>
  );
}

// What a learner registering themselves picks instead of a birth date. The server applies the same rules
// (stcbe's SignupAgeBand): under 16 must be registered by a parent, 16-17 needs a parent's confirmation.
const AGE_BAND_OPTIONS: { value: StudentAgeBand; label: string }[] = [
  { value: "PARENT_ONLY", label: "Under 16" },
  { value: "NEEDS_CONSENT", label: "16-17" },
  { value: "ADULT", label: "18 or older" },
];

const UNDER_16_MESSAGE =
  "Children under 16 can't create their own account. Please ask a parent or guardian to register you from their own page.";

function formatMoney(currency?: string, amount?: number) {
  if (amount == null) return "";
  return `${currency ?? "NGN"} ${amount.toLocaleString()}`;
}

interface EnrollChoice {
  courseId?: string;
  // Set on a Special Course page: the student record the payment is for.
  specialStudentId?: string;
  courseTitle?: string;
  taxonomyNodeId?: string;
  // Only relevant for services whose flowRequirements.requires_age_range is
  // true (e.g. tech-bootcamp) - StudentService.assertServiceDetailsSatisfyFlowRequirements
  // checks this as a plain string, completely independent of
  // selectedSubjectNodeIds, so picking a node under an Age Range branch of
  // the flow tree does NOT by itself satisfy it.
  ageLevel?: string;
  label: string;
  amount: number;
  currency: string;
}

// One short form replacing the generic multi-step registration wizard for a
// visitor who arrived at a specific campaign's /go/:slug page - the
// service/cohort are already fixed by the admin (see stcbe's
// ICampaignLandingPage). Enrollment then goes one of two ways, per the
// page's own pricingMode:
//  - FLOW_TREE (the default): the visitor drills through the service's
//    curriculum tree directly on this page - public data, so it (and its
//    live per-leaf pricing) can happen before signup, no Course involved.
//  - COURSE: enrolls into a full Course. Course browsing needs auth, so an
//    unlocked course only gets picked right after silent signup/login.
// Either way, submitting silently chains the same steps the wizard already
// performs as separate pages (sign up -> log in -> submit the enrollment ->
// pay via Paystack -> land in the LMS) - no parallel account/enrollment/
// payment logic, just fewer screens.
//
// One child per submission: enrollment, pricing, coupon redemption and the
// Paystack charge are all per-child on the backend, so the form points a
// family with several children at WhatsApp rather than faking it here.
export default function CampaignSignupForm({ page, cohortName }: { page: CampaignLandingPage; cohortName: string }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  // An STC Agent's or referrer's code from the link (/go/<slug>?ref=TUNDE) or one opened earlier in the visit. Filled in
  // even when the page hides the referral box, so the person who shared the page is still credited.
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("ref")?.trim() || getRememberedRef();
    if (code) setForm((p) => (p.referralCode ? p : { ...p, referralCode: code }));
  }, []);
  // Digits only, country code included (e.g. "2348012345678") - what react-phone-input-2 emits. dialCode is kept so the
  // number after the country code can be checked on its own.
  const [phoneDialCode, setPhoneDialCode] = useState("1");
  // Once the parent has pressed the button, every field that is still empty/invalid is outlined in red - and the outline
  // clears by itself as each one is fixed (the set is recomputed from the live form on every render).
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [countries, setCountries] = useState<ITaxonomyOption[]>([]);
  const [languages, setLanguages] = useState<ITaxonomyOption[]>([]);
  const [isLoading, setIsLoading] = useState(page.pricingMode !== "SPECIAL_COURSE");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // "Before you pay" consent, shown once the account exists and a specific
  // choice (course/subject + price) is settled - same gate the main
  // registration wizard uses (PaymentConsentModal), just reached via one
  // continuous form instead of a multi-step review page.
  const [pendingChoice, setPendingChoice] = useState<EnrollChoice | null>(null);
  const [showConsent, setShowConsent] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  // --- FLOW_TREE mode: public, so this all happens before signup ---
  const [flowTreePath, setFlowTreePath] = useState<CurriculumNode[]>([]);
  const [flowTreeOptions, setFlowTreeOptions] = useState<CurriculumNode[]>([]);
  const [flowTreeLeaf, setFlowTreeLeaf] = useState<CurriculumNode | null>(null);
  const [flowTreeQuote, setFlowTreeQuote] = useState<{ amount: number; currency: string } | null>(null);
  const [isLoadingFlowTreeStep, setIsLoadingFlowTreeStep] = useState(false);

  // --- COURSE mode: course browsing needs auth, so it's deferred ---
  const [quote, setQuote] = useState<{ amount: number; currency: string } | null>(null);
  const [needsCourseChoice, setNeedsCourseChoice] = useState(false);
  const [phase, setPhase] = useState<"form" | "choose-course" | "consent-pending" | "registered">("form");
  const [answers, setAnswers] = useState<Record<string, CustomFieldValue>>({});
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [chosenCourseId, setChosenCourseId] = useState("");

  // Set when a price fetch fails, so the price area shows a retry instead of a
  // loading state that never ends.
  const [priceError, setPriceError] = useState<string | null>(null);

  const isSpecial = page.pricingMode === "SPECIAL_COURSE";
  const isFlowTree = page.pricingMode !== "COURSE" && !isSpecial;
  const isStudent = page.registrantType === "STUDENT";
  const serviceType = page.serviceType ?? "";
  // A Special Course can have its own price for the visitor's country; otherwise the default applies.
  const specialPrice = page.specialCourse
    ? (() => {
        const match = page.specialCourse.countryPrices?.find((p) => p.country.toLowerCase() === form.countryOfResidence.toLowerCase());
        return match ? { amount: match.amount, currency: match.currency } : { amount: page.specialCourse.price, currency: page.specialCourse.currency };
      })()
    : null;
  const hidden = new Set(page.hiddenFields ?? []);
  const isUnder16 = isStudent && form.studentAgeBand === "PARENT_ONLY";
  // 16-17 year olds need a parent to confirm by email before the account works.
  const needsGuardian = isStudent && form.studentAgeBand === "NEEDS_CONSENT";
  // No price is shown until the family has said where they live: that decides the currency and any
  // country-specific price, exactly as the real charge is worked out.
  const hasCountry = !!form.countryOfResidence;
  // The page's own extra questions, in the shape the shared question renderer expects.
  const customFields: ICustomFormField[] = (page.customQuestions ?? []).map((q, i) => ({
    id: q.id,
    stage: "student-registration:child-info",
    label: q.label,
    fieldType: q.fieldType as CustomFormFieldType,
    options: q.options,
    required: q.required,
    order: i,
    isActive: true,
  }));

  // The price is resolved server-side from the visitor's IP/country (and any
  // currency the Super Admin assigned to that country), so it is already in the
  // visitor's currency wherever Price Management and the payment gateway support it.
  // Only the newest quote request may set the price: switching country (or option) quickly must not let a slower,
  // older answer overwrite the current one.
  const quoteSeq = useRef(0);

  const fetchFlowTreeQuote = async (nodeId: string, residenceCountry: string) => {
    const seq = ++quoteSeq.current;
    setPriceError(null);
    setFlowTreeQuote(null);
    if (!residenceCountry) return;
    const [quoteRes, quoteError] = await QuotePricingAction({
      serviceType,
      taxonomyNodeId: nodeId,
      classGroupId: page.classGroupId,
      residenceCountry,
    });
    if (seq !== quoteSeq.current) return;
    if (quoteRes?.data) setFlowTreeQuote({ amount: quoteRes.data.amount, currency: quoteRes.data.currency });
    else setPriceError(quoteError || "Could not load the price.");
  };

  const fetchCourseQuote = async (residenceCountry: string) => {
    const seq = ++quoteSeq.current;
    setPriceError(null);
    setQuote(null);
    if (!residenceCountry) return;
    const [quoteRes, quoteError] = await QuotePricingAction({
      serviceType,
      courseId: page.courseId,
      classGroupId: page.classGroupId,
      residenceCountry,
    });
    if (seq !== quoteSeq.current) return;
    if (quoteRes?.data) setQuote({ amount: quoteRes.data.amount, currency: quoteRes.data.currency });
    else setPriceError(quoteError || "Could not load the price.");
  };

  const handleRetryPrice = async () => {
    if (isFlowTree && flowTreeLeaf) await fetchFlowTreeQuote(flowTreeLeaf.id, form.countryOfResidence);
    else if (!isFlowTree && !isSpecial && page.courseId) await fetchCourseQuote(form.countryOfResidence);
  };

  // Re-price whenever the country changes (or is first picked) - the price depends on it.
  const handleCountryChange = (country: string) => {
    setForm((prev) => ({ ...prev, countryOfResidence: country }));
    if (isFlowTree && flowTreeLeaf) fetchFlowTreeQuote(flowTreeLeaf.id, country);
    else if (!isFlowTree && !isSpecial && page.courseId) fetchCourseQuote(country);
  };

  // "Tap to copy" on the offer banner also drops the code into the coupon field.
  useEffect(() => {
    const onApply = (e: Event) => {
      const code = (e as CustomEvent<string>).detail;
      if (typeof code === "string") setForm((prev) => ({ ...prev, couponCode: code }));
    };
    window.addEventListener(APPLY_COUPON_EVENT, onApply);
    return () => window.removeEventListener(APPLY_COUPON_EVENT, onApply);
  }, []);

  useEffect(() => {
    Promise.all([GetTaxonomyOptionsAction(TaxonomyOptionKind.COUNTRY), GetTaxonomyOptionsAction(TaxonomyOptionKind.LANGUAGE)]).then(
      ([[countryRes], [languageRes]]) => {
        setCountries(countryRes?.data ?? []);
        setLanguages(languageRes?.data ?? []);
      }
    );

    if (isFlowTree) {
      (async () => {
        if (page.taxonomyNodeId) {
          const [[lockedRes], [childrenRes]] = await Promise.all([
            GetCurriculumNodeAction(page.taxonomyNodeId),
            GetCurriculumChildrenAction(page.taxonomyNodeId, serviceType),
          ]);
          const locked = lockedRes?.data;
          const children = childrenRes?.data ?? [];
          if (locked && children.length > 0) {
            setFlowTreePath([locked]);
            setFlowTreeOptions(children);
          } else if (locked) {
            // The lock is itself a leaf - nothing to pick, price it directly.
            setFlowTreeLeaf(locked);
            await fetchFlowTreeQuote(locked.id, form.countryOfResidence);
          }
        } else {
          const [res] = await GetCurriculumChildrenAction(null, serviceType);
          setFlowTreeOptions(res?.data ?? []);
        }
        setIsLoading(false);
      })();
    } else if (!isSpecial) {
      (async () => {
        setNeedsCourseChoice(!page.courseId);
        // Priced once a country is picked (see the effect above).
        setIsLoading(false);
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page.serviceType, page.courseId, page.taxonomyNodeId, page.classGroupId, page.pricingMode]);

  const flagged = new Set<string>();
  if (submitAttempted) {
    if (!form.parentFirstName.trim()) flagged.add("parentFirstName");
    if (!form.parentLastName.trim()) flagged.add("parentLastName");
    if (isStudent && (!form.studentAgeBand || isUnder16)) flagged.add("studentAgeBand");
    if (needsGuardian && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.guardianEmail.trim())) flagged.add("guardianEmail");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.parentEmail.trim())) flagged.add("parentEmail");
    if (!form.parentPhone || form.parentPhone.length - phoneDialCode.length < 6) flagged.add("parentPhone");
    if (!form.password || !isValidPassword(form.password)) flagged.add("password");
    if (!isStudent && !form.childFullName.trim()) flagged.add("childFullName");
    if (!hidden.has("gender") && !form.childGender) flagged.add("childGender");
    if (!isStudent && !form.childDateOfBirth) flagged.add("childDateOfBirth");
    if (!form.countryOfResidence) flagged.add("countryOfResidence");
    if (!hidden.has("primaryLanguage") && !form.primaryLanguage) flagged.add("primaryLanguage");
    for (const f of customFields) {
      const v = answers[f.id];
      if (f.required && (v === undefined || v === "" || (Array.isArray(v) && v.length === 0))) flagged.add(`q:${f.id}`);
    }
    if (isFlowTree && !flowTreeLeaf) flagged.add("choice");
  }
  const hl = (key: string) => (flagged.has(key) ? "rounded-md ring-2 ring-red-500 ring-offset-1" : "");

  const countryOptions = countries.map((c) => ({ value: c.value, label: c.label }));
  const languageOptions = languages.map((l) => ({ value: l.value, label: l.label }));

  const handleChange = (patch: Partial<FormState>) => setForm((prev) => ({ ...prev, ...patch }));

  const canGoBackInTree = page.taxonomyNodeId ? flowTreePath.length > 1 : flowTreePath.length > 0;

  const handlePickFlowTreeNode = async (node: CurriculumNode) => {
    setError(null);
    setPriceError(null);
    setIsLoadingFlowTreeStep(true);
    setFlowTreeLeaf(null);
    setFlowTreeQuote(null);
    const [childrenRes] = await GetCurriculumChildrenAction(node.id, serviceType);
    const children = childrenRes?.data ?? [];
    if (children.length > 0) {
      setFlowTreePath((prev) => [...prev, node]);
      setFlowTreeOptions(children);
    } else {
      setFlowTreeLeaf(node);
      await fetchFlowTreeQuote(node.id, form.countryOfResidence);
    }
    setIsLoadingFlowTreeStep(false);
  };

  const handleBackInTree = async () => {
    if (!canGoBackInTree) return;
    setError(null);
    setPriceError(null);
    setIsLoadingFlowTreeStep(true);
    const newPath = flowTreePath.slice(0, -1);
    const parentNode = newPath[newPath.length - 1];
    const parentId = parentNode ? parentNode.id : page.taxonomyNodeId ?? null;
    const [res] = await GetCurriculumChildrenAction(parentId, serviceType);
    setFlowTreePath(newPath);
    setFlowTreeOptions(res?.data ?? []);
    setFlowTreeLeaf(null);
    setFlowTreeQuote(null);
    setIsLoadingFlowTreeStep(false);
  };

  // Actually creates the enrollment and opens Paystack - only ever called
  // after the parent has agreed to PaymentConsentModal (see requestPayment).
  const submitEnrollment = async (choice: EnrollChoice) => {
    // A Special Course: the student record already exists, only the payment is left.
    if (choice.specialStudentId) {
      setStep("Preparing payment...");
      const [payRes, payError] = await InitiatePaymentAction({
        student: choice.specialStudentId,
        amount: choice.amount,
        currency: choice.currency,
        description: `${choice.courseTitle ?? choice.label}`,
        country: form.countryOfResidence,
        couponCode: form.couponCode.trim() || undefined,
        // The server prices this from the course itself - the amount above is never trusted.
        metadata: { courseId: choice.courseId },
      });
      if (payError || !payRes?.data) {
        setError(payError || "We couldn't start the payment. You can pay from Payment History once logged in.");
        return;
      }
      await openPayment(payRes.data, choice);
      return;
    }

    setStep("Submitting enrollment...");
    const gender = form.childGender;
    const primaryLanguage = form.primaryLanguage;
    const childName = isStudent ? `${form.parentFirstName} ${form.parentLastName}`.trim() : form.childFullName;
    const [enrollRes, enrollError] = await EnrollAction({
      fullName: childName,
      gender,
      ...(isStudent ? {} : { dateOfBirth: form.childDateOfBirth }),
      phone: `+${form.parentPhone}`,
      countryOfResidence: form.countryOfResidence,
      primaryLanguage,
      userType: isStudent ? "student" : "parent",
      ...(isStudent
        ? {}
        : {
            parentName: `${form.parentFirstName} ${form.parentLastName}`,
            parentEmail: form.parentEmail,
            parentPhone: `+${form.parentPhone}`,
          }),
      campaignSlug: customFields.length > 0 ? page.slug : undefined,
      customFieldResponses: customFields.length > 0 ? answers : undefined,
      // Redeemed server-side against the server's own recomputed price
      // (StudentService.computeEnrollmentQuote) - an invalid/expired/
      // exhausted code throws and aborts the enrollment, which is why this
      // is validated (see handleSubmit) before ever reaching here.
      couponCode: form.couponCode.trim() || undefined,
      serviceDetails: {
        serviceType,
        courseId: choice.courseId,
        classGroupId: page.classGroupId,
        learningFocus: page.heading,
        learningGoals: page.heading,
        selectedSubjects: [choice.label],
        selectedSubjectNodeIds: choice.taxonomyNodeId ? [choice.taxonomyNodeId] : undefined,
        ageLevel: choice.ageLevel,
        tutorGender: "No preference",
        totalCost: choice.amount,
      },
      schedule: [],
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
    if (enrollError || !enrollRes?.data) {
      setError(enrollError || "Could not submit your enrollment.");
      return;
    }

    await openPayment(enrollRes.data.payment as PaymentRequest | undefined, choice);
  };

  // Where this visitor lands after paying (or closing checkout): their own LMS.
  const homeRoutes = isStudent ? ROUTES.LMS.STUDENT : ROUTES.LMS.PARENT;

  // Opens checkout for a payment the server has already created (service enrolment
  // or a Special Course) - one tail for both so they behave the same.
  const openPayment = async (payment: PaymentRequest | undefined, choice: EnrollChoice) => {
    if (!payment) {
      router.push(homeRoutes.DASHBOARD);
      return;
    }
    if ((payment as PaymentRequest & { fullyCoveredByWallet?: boolean }).fullyCoveredByWallet) {
      trackMetaEvent("Purchase", { value: choice.amount, currency: choice.currency });
      router.push(homeRoutes.PAYMENT_HISTORY);
      return;
    }

    setStep("Opening secure payment...");
    const popup = await createCheckout(payment, { returnTo: homeRoutes.PAYMENT_HISTORY });
    popup.resumeTransaction(payment.access_code, {
      onSuccess: async () => {
        const { VerifyPaymentAction } = await import("@/server/payment");
        const [verifyRes] = await VerifyPaymentAction(payment.reference);
        // Only count a payment that actually verified. The amount is the price
        // quoted on this page (before any coupon discount).
        if (verifyRes?.data?.status === "COMPLETED") trackMetaEvent("Purchase", { value: choice.amount, currency: choice.currency });
        router.push(homeRoutes.PAYMENT_HISTORY);
      },
      onCancel: () => {
        router.push(homeRoutes.PAYMENT_HISTORY);
      },
      onError: (popupError: { message?: string }) => {
        setError(popupError?.message || "Payment failed - please try again from Payment History once logged in.");
      },
    });
  };

  const requestPayment = (choice: EnrollChoice) => {
    setPendingChoice(choice);
    setShowConsent(true);
  };

  const handleAgreeToPay = async () => {
    if (!pendingChoice) return;
    setIsPaying(true);
    try {
      await submitEnrollment(pendingChoice);
    } finally {
      setIsPaying(false);
      setShowConsent(false);
    }
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitAttempted(true);
    if (
      !form.parentFirstName ||
      !form.parentLastName ||
      !form.parentEmail ||
      !form.parentPhone ||
      !form.password ||
      (!isStudent && !form.childFullName) ||
      (!hidden.has("gender") && !form.childGender) ||
      (!isStudent && !form.childDateOfBirth) ||
      (isStudent && !form.studentAgeBand) ||
      !form.countryOfResidence ||
      (!hidden.has("primaryLanguage") && !form.primaryLanguage)
    ) {
      setError("Please fill in every field");
      return;
    }
    if (isUnder16) {
      setError(UNDER_16_MESSAGE);
      return;
    }
    if (needsGuardian) {
      const guardian = form.guardianEmail.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guardian)) {
        setError("Please enter your parent or guardian's email so they can confirm your account");
        return;
      }
      if (guardian.toLowerCase() === form.parentEmail.trim().toLowerCase()) {
        setError("Your parent or guardian's email must be different from your own");
        return;
      }
    }
    if (customFields.some((f) => flagged.has(`q:${f.id}`))) {
      setError("Please answer the required questions");
      return;
    }
    // Both are how the team reaches the family, so they are checked on their own with a specific message.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.parentEmail.trim())) {
      setError("Please enter a valid email address");
      return;
    }
    // Country code + the number itself: the digits after the dial code must be a plausible number.
    if (!form.parentPhone || form.parentPhone.length - phoneDialCode.length < 6) {
      setError("Please enter your phone number with its country code");
      return;
    }
    if (isFlowTree && !flowTreeLeaf) {
      setError("Please choose from the list");
      return;
    }
    // A price that hasn't arrived (or failed) would otherwise be submitted as 0.
    if ((isFlowTree && flowTreeLeaf && !flowTreeQuote) || (!isFlowTree && !isSpecial && page.courseId && !quote)) {
      setError(priceError ? "We couldn't load the price - please retry it before continuing." : "The price is still loading - one moment.");
      return;
    }
    if (!isValidPassword(form.password)) {
      setError(PASSWORD_POLICY_MESSAGE);
      return;
    }
    if (!termsAccepted) {
      setError("Please tick the box to agree to the Terms before continuing");
      return;
    }

    setIsSubmitting(true);
    try {
      setStep("Creating your account...");
      const [, signupError] = await RegisterForCampaignAction(page.slug, {
        firstName: form.parentFirstName,
        lastName: form.parentLastName,
        email: form.parentEmail,
        phone: `+${form.parentPhone}`,
        role: isStudent ? UserRole.STUDENT : UserRole.PARENT,
        password: form.password,
        ...(isStudent && form.studentAgeBand ? { ageBand: form.studentAgeBand, ...(needsGuardian ? { parentEmail: form.guardianEmail.trim() } : {}) } : {}),
      });
      // An earlier attempt on this exact page can fail partway through
      // (network drop, a later step erroring) after the account itself was
      // already created - retrying now auto-signs-in with whatever email/
      // password was just typed; if that's the same family retrying, it
      // just works and the flow continues. Only a genuine mismatch (someone
      // else's email, or a mistyped password) falls through to sign-in.
      if (signupError) {
        if (!signupError.toLowerCase().includes("email already exists")) {
          setError(signupError);
          return;
        }
        setStep("This email already has an account - signing you in...");
        const [retryRes, retryError] = await SigninAction({ email: form.parentEmail, password: form.password });
        if (retryError || !retryRes?.data?.token) {
          setError("This email is already registered. Please sign in instead, then continue from your dashboard.");
          router.push(`${ROUTES.AUTH.LOGIN}?email=${encodeURIComponent(form.parentEmail)}`);
          return;
        }
        // The matched account might not be a family account at all (e.g. an
        // existing tutor's own login) - enrolling would just fail server-side
        // with a confusing generic permissions error, so catch it here with a
        // message that actually explains what's wrong.
        const existingRole = retryRes.data.user.role;
        const wantedRole = isStudent ? UserRole.STUDENT : UserRole.PARENT;
        if (existingRole !== wantedRole) {
          setError(
            `This email already has a ${existingRole.toLowerCase()} account on our platform, which can't be used on this page - please use a different email address.`
          );
          return;
        }
      } else {
        // A brand-new account was just created from this ad landing page.
        trackMetaEvent("Lead");
        if (needsGuardian) {
          // A 16-17 year old's account stays on hold until a parent confirms it, so there is nobody to sign in yet.
          setPhase("consent-pending");
          return;
        }
        setStep("Signing you in...");
        const [signinRes, signinError] = await SigninAction({ email: form.parentEmail, password: form.password });
        if (signinError || !signinRes?.data?.token) {
          setError(signinError || "Could not sign you in - please try logging in manually.");
          return;
        }
      }

      // The family ticked the Terms box on this form. Record it now: until it is recorded the server refuses the steps
      // below (referral, coupon, enrolment) for this account.
      setStep("Saving your agreement...");
      await AcceptTermsAction();

      // Referral attribution (who gets credited if this family ever pays) is
      // separate from a coupon (a discount on this specific charge) - see
      // ReferralService.applyReferralCode vs CouponService.redeem. Applying
      // the referral code is best-effort: an already-referred account or a
      // bad code here shouldn't block payment, it just means no one gets
      // attributed for this signup.
      if (form.referralCode.trim()) {
        setStep("Applying referral code...");
        await ApplyReferralCodeAction(form.referralCode.trim());
      }

      // Unlike the referral code, an invalid/expired/exhausted coupon THROWS
      // and aborts the whole enrollment if sent as-is (CouponService.redeem
      // actually consumes it at submit time) - so it's checked here first,
      // with a clear error the family can act on, rather than surfacing that
      // failure after they've already gone through the payment consent step.
      if (form.couponCode.trim()) {
        setStep("Checking coupon code...");
        const previewAmount = isSpecial ? specialPrice?.amount ?? 0 : isFlowTree ? flowTreeQuote?.amount ?? 0 : quote?.amount ?? 0;
        const [, couponError] = await ValidateCouponAction(form.couponCode.trim(), previewAmount);
        if (couponError) {
          setError(couponError);
          return;
        }
      }

      if (isSpecial) {
        setStep("Saving your registration...");
        const [regRes, regError] = await EnrollViaCampaignPageAction(page.slug, {
          fullName: isStudent ? `${form.parentFirstName} ${form.parentLastName}`.trim() : form.childFullName,
          dateOfBirth: isStudent ? undefined : form.childDateOfBirth,
          gender: form.childGender || undefined,
          countryOfResidence: form.countryOfResidence,
          primaryLanguage: form.primaryLanguage || undefined,
          phone: `+${form.parentPhone}`,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          customFieldResponses: customFields.length > 0 ? (answers as Record<string, string | string[] | number | boolean>) : undefined,
        });
        if (regError || !regRes?.data) {
          setError(regError || "Could not save your registration.");
          return;
        }
        const reg = regRes.data;
        if (!reg.requiresPayment || page.payOnPage === false) {
          // Free (already enrolled) or the page leaves payment to the dashboard.
          setPhase("registered");
          return;
        }
        requestPayment({
          courseId: reg.courseId,
          courseTitle: reg.courseTitle,
          specialStudentId: reg.studentId,
          label: reg.courseTitle,
          amount: reg.amount,
          currency: reg.currency,
        });
        return;
      }

      if (isFlowTree) {
        // Both the pick and the price were already resolved above, before
        // signup - nothing left to do but submit. Age Range is only ever the
        // tree's root stage (see stcbe's AGE_RANGE_STAGE) or the locked
        // starting node itself, so it's whichever of those is an AGE_RANGE
        // node; a leaf-locked page with no Age Range in its path at all has
        // no age to report, which is fine for services that don't need one.
        const ageLevel =
          flowTreePath.find((n) => n.type === CurriculumNodeType.AGE_RANGE)?.name ??
          (flowTreeLeaf?.type === CurriculumNodeType.AGE_RANGE ? flowTreeLeaf.name : undefined);
        requestPayment({
          taxonomyNodeId: flowTreeLeaf!.id,
          label: flowTreeLeaf!.name,
          amount: flowTreeQuote?.amount ?? 0,
          currency: flowTreeQuote?.currency ?? "NGN",
          ageLevel,
        });
        return;
      }

      if (needsCourseChoice) {
        setStep("Loading courses...");
        const [coursesRes, coursesError] = await GetCoursesAction({ serviceType });
        const courses = coursesRes?.data ?? [];
        if (coursesError || courses.length === 0) {
          setError(coursesError || "No courses are available for this program right now - please contact us.");
          return;
        }
        if (courses.length === 1) {
          requestPayment({ courseId: courses[0].id, label: courses[0].title, amount: courses[0].price, currency: courses[0].currency });
          return;
        }
        setAvailableCourses(courses);
        setPhase("choose-course");
        return;
      }

      requestPayment({
        courseId: page.courseId,
        label: page.title,
        amount: quote?.amount ?? 0,
        currency: quote?.currency ?? "NGN",
      });
    } catch {
      setError("Something went wrong - please try again.");
    } finally {
      setIsSubmitting(false);
      setStep(null);
    }
  };

  const handleConfirmCourse = () => {
    const course = availableCourses.find((c) => c.id === chosenCourseId);
    if (!course) {
      setError("Please choose a course");
      return;
    }
    setError(null);
    requestPayment({ courseId: course.id, label: course.title, amount: course.price, currency: course.currency });
  };

  if (phase === "consent-pending") {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 md:sticky md:top-6 space-y-3">
        <p className="text-lg font-bold text-gray-900 leading-snug">{cohortName}</p>
        <p className="text-sm text-gray-700">
          Your account is created, but because you are under 18 your parent or guardian has to confirm it first. We&apos;ve emailed them a link
          ({form.guardianEmail}) - once they confirm, log in and finish your registration.
        </p>
        <Button className="w-full" onClick={() => router.push(`${ROUTES.AUTH.LOGIN}?email=${encodeURIComponent(form.parentEmail)}`)}>
          Go to log in
        </Button>
      </div>
    );
  }

  if (phase === "registered") {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 md:sticky md:top-6 space-y-3">
        <p className="text-lg font-bold text-gray-900 leading-snug">{cohortName}</p>
        <p className="text-sm text-gray-700">
          {specialPrice && specialPrice.amount > 0
            ? "You're registered. Pay for the course from Payment History in your dashboard to unlock it."
            : "You're registered and enrolled."}
        </p>
        <Button className="w-full" onClick={() => router.push(homeRoutes.DASHBOARD)}>
          Go to my dashboard
        </Button>
      </div>
    );
  }

  if (phase === "choose-course") {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 md:sticky md:top-6 space-y-4">
        <p className="text-lg font-bold text-gray-900 leading-snug">{cohortName}</p>
        <p className="text-sm text-gray-700">Your account is ready - now pick which course to enroll in:</p>
        {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">{error}</p>}
        <div className="space-y-2">
          {availableCourses.map((c) => (
            <label
              key={c.id}
              className={`flex items-center justify-between gap-2 border rounded-md px-3 py-2 text-sm cursor-pointer ${
                chosenCourseId === c.id ? "border-stc-royal bg-stc-cyan-soft" : "border-gray-200"
              }`}
            >
              <span className="flex items-center gap-2">
                <input type="radio" name="course" checked={chosenCourseId === c.id} onChange={() => setChosenCourseId(c.id)} />
                {c.title}
              </span>
              <span className="font-medium text-gray-700 text-right">
                <LocalFirstPrice amount={c.price} currency={c.currency} country={form.countryOfResidence}>{formatMoney(c.currency, c.price)}</LocalFirstPrice>
              </span>
            </label>
          ))}
        </div>
        <Button className="w-full" size="lg" onClick={handleConfirmCourse} disabled={isSubmitting}>
          {isSubmitting ? step || "Please wait..." : "Continue to payment"}
        </Button>
        <PaymentConsentModal open={showConsent} onAgree={handleAgreeToPay} onOpenChange={setShowConsent} isSubmitting={isPaying} />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 md:sticky md:top-6 space-y-4">
      <p className="text-lg font-bold text-gray-900 leading-snug">{cohortName}</p>

      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">{error}</p>}

      <div className="space-y-3">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Your details</p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label>First name</Label>
            <div className={hl("parentFirstName")}>
              <Input value={form.parentFirstName} onChange={(e) => handleChange({ parentFirstName: e.target.value })} />
            </div>
          </div>
          <div>
            <Label>Last name</Label>
            <div className={hl("parentLastName")}>
              <Input value={form.parentLastName} onChange={(e) => handleChange({ parentLastName: e.target.value })} />
            </div>
          </div>
        </div>
        <div>
          <Label>Email *</Label>
          <div className={hl("parentEmail")}>
          <Input type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required placeholder="name@example.com" value={form.parentEmail} onChange={(e) => handleChange({ parentEmail: e.target.value.replace(/\s/g, "") })} />
          </div>
        </div>
        <div>
          <Label>Phone number *</Label>
          <div className={hl("parentPhone")}>
          <PhoneInput
            country="us"
            enableSearch
            value={form.parentPhone}
            onChange={(value, data) => {
              handleChange({ parentPhone: value });
              if (data && "dialCode" in data) setPhoneDialCode(data.dialCode);
            }}
            inputProps={{ name: "phone", autoComplete: "tel", required: true }}
            containerClass="!w-full"
            inputStyle={{ width: "100%" }}
          />
          </div>
        </div>
        <div>
          <Label>Choose a password</Label>
          <div className={hl("password")}>
          <PasswordInput autoComplete="new-password" value={form.password} onChange={(e) => handleChange({ password: e.target.value })} placeholder="8+ characters, with an uppercase letter and a number" />
          </div>
        </div>

        {!isStudent && (
          <>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide pt-2">Your child&apos;s details</p>
            <div>
              <Label>Full name</Label>
              <div className={hl("childFullName")}>
                <Input value={form.childFullName} onChange={(e) => handleChange({ childFullName: e.target.value })} />
              </div>
            </div>
          </>
        )}
        <div className="grid grid-cols-2 gap-2">
          {!hidden.has("gender") && (
            <div>
              <Label>Gender</Label>
              <div className={hl("childGender")}>
              <Select value={form.childGender} onValueChange={(value) => handleChange({ childGender: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
              </div>
            </div>
          )}
          {isStudent ? (
            <div className={hidden.has("gender") ? "col-span-2" : ""}>
              <Label>Your age</Label>
              <div className={hl("studentAgeBand")}>
                <Select value={form.studentAgeBand} onValueChange={(value) => handleChange({ studentAgeBand: value as StudentAgeBand })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    {AGE_BAND_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : (
            <div className={hidden.has("gender") ? "col-span-2" : ""}>
              <Label>Date of birth</Label>
              <div className={hl("childDateOfBirth")}>
                <Input type="date" max={new Date().toISOString().slice(0, 10)} value={form.childDateOfBirth} onChange={(e) => handleChange({ childDateOfBirth: e.target.value })} />
              </div>
            </div>
          )}
        </div>
        {isUnder16 && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">{UNDER_16_MESSAGE}</p>
        )}
        {needsGuardian && (
          <div>
            <Label>Parent or guardian&apos;s email</Label>
            <div className={hl("guardianEmail")}>
              <Input type="email" inputMode="email" autoCapitalize="none" spellCheck={false} placeholder="parent@example.com" value={form.guardianEmail} onChange={(e) => handleChange({ guardianEmail: e.target.value.replace(/\s/g, "") })} />
            </div>
            <p className="text-xs text-gray-500 mt-1">You&apos;re under 18, so a parent or guardian has to confirm your account by email.</p>
          </div>
        )}
        <div>
          <Label>Country of residence</Label>
          <div className={hl("countryOfResidence")}>
            <SearchableCombobox
              options={countryOptions}
              value={form.countryOfResidence}
              onChange={handleCountryChange}
              placeholder="Select country"
            />
          </div>
        </div>
        {!hidden.has("primaryLanguage") && (
          <div>
            <Label>Primary language</Label>
            <div className={hl("primaryLanguage")}>
              <SearchableCombobox
                options={languageOptions}
                value={form.primaryLanguage}
                onChange={(value) => handleChange({ primaryLanguage: value })}
                placeholder="Select language"
              />
            </div>
          </div>
        )}
        {customFields.map((f) => (
          <div key={f.id} className={hl(`q:${f.id}`)}>
            <DynamicQuestionField field={f} value={answers[f.id]} onChange={(value) => setAnswers((prev) => ({ ...prev, [f.id]: value }))} />
          </div>
        ))}
        {!isStudent && (
          <p className="text-xs text-gray-500">
            Registering more than one child? <WhatsAppLink pageName={cohortName} label="Message us on WhatsApp" />
          </p>
        )}

        {(!hidden.has("couponCode") || !hidden.has("referralCode")) && (
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2 pt-1">
            {!hidden.has("couponCode") && (
              <div>
                <Label>Coupon code (optional)</Label>
                <Input
                  value={form.couponCode}
                  onChange={(e) => handleChange({ couponCode: e.target.value })}
                  placeholder={page.promoCouponCode || "e.g. SAVE15"}
                />
              </div>
            )}
            {!hidden.has("referralCode") && (
              <div>
                <Label>Referral code (optional)</Label>
                <Input value={form.referralCode} onChange={(e) => handleChange({ referralCode: e.target.value })} placeholder="Who referred you?" />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-gray-100 pt-4">
        {isSpecial ? (
          <div className="space-y-1">
            <p className="text-sm text-gray-500">{page.specialCourse?.title ?? "Price"}</p>
            {page.specialCourse && specialPrice && !hasCountry ? (
              <p className="text-sm text-gray-700">Select your country above to see the price.</p>
            ) : page.specialCourse && specialPrice ? (
              specialPrice.amount > 0 ? (
                <p className="text-2xl font-bold text-gray-900">
                  <LocalFirstPrice amount={specialPrice.amount} currency={specialPrice.currency} country={form.countryOfResidence} explain>
                    {formatMoney(specialPrice.currency, specialPrice.amount)}
                  </LocalFirstPrice>
                </p>
              ) : (
                <p className="text-2xl font-bold text-gray-900">Free</p>
              )
            ) : (
              <p className="text-sm text-red-700">This course isn&apos;t open for registration right now - please contact us.</p>
            )}
          </div>
        ) : isFlowTree ? (
          <div className={`space-y-2 ${flagged.has("choice") ? "rounded-md ring-2 ring-red-500 ring-offset-2 p-2" : ""}`}>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              {flowTreePath.length > 0 && (
                <span className="block normal-case text-gray-500 mb-1 font-normal">
                  {flowTreePath.map((n) => n.name).join(" > ")}
                </span>
              )}
              {flowTreeLeaf ? "Selected" : "Choose an option"}
            </p>
            {flowTreeLeaf ? (
              <div className="space-y-1">
                <p className="text-sm font-medium text-gray-700">{flowTreeLeaf.name}</p>
                {!hasCountry ? (
                  <p className="text-sm text-gray-700">Select your country above to see the price.</p>
                ) : flowTreeQuote ? (
                  <>
                    <p className="text-2xl font-bold text-gray-900"><LocalFirstPrice amount={flowTreeQuote.amount} currency={flowTreeQuote.currency} country={form.countryOfResidence} explain>{formatMoney(flowTreeQuote.currency, flowTreeQuote.amount)}</LocalFirstPrice></p>
                  </>
                ) : priceError ? (
                  <PriceError onRetry={handleRetryPrice} pageName={cohortName} />
                ) : (
                  <PriceSkeleton />
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-700">{hasCountry ? "Pick one below to see its price." : "Pick one below, and select your country above, to see its price."}</p>
            )}
            <div className="space-y-1.5">
              {canGoBackInTree && (
                <button type="button" onClick={handleBackInTree} className="text-xs text-stc-accent hover:underline">← Back</button>
              )}
              {isLoading || isLoadingFlowTreeStep ? (
                <div className="space-y-1.5" role="status" aria-label="Loading options">
                  <div className="h-10 rounded-md bg-gray-200 animate-pulse" />
                  <div className="h-10 rounded-md bg-gray-200 animate-pulse" />
                </div>
              ) : flowTreeOptions.length === 0 ? (
                <p className="text-sm text-gray-500">Nothing available here yet - please contact us.</p>
              ) : (
                flowTreeOptions.map((n) => (
                  <button key={n.id} type="button" onClick={() => handlePickFlowTreeNode(n)} className={`w-full text-left border rounded-md px-3 py-2.5 text-sm ${flowTreeLeaf?.id === n.id ? "border-stc-royal bg-stc-cyan-soft" : "border-gray-200 hover:bg-gray-50"}`}>{n.name}</button>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <p className="text-sm text-gray-500">Price</p>
            {needsCourseChoice ? (
              <p className="text-sm text-gray-700">Depends on the course you choose - shown before you pay.</p>
            ) : !hasCountry ? (
              <p className="text-sm text-gray-700">Select your country above to see the price.</p>
            ) : isLoading ? (
              <PriceSkeleton />
            ) : quote ? (
              <>
                <p className="text-2xl font-bold text-gray-900"><LocalFirstPrice amount={quote.amount} currency={quote.currency} country={form.countryOfResidence} explain>{formatMoney(quote.currency, quote.amount)}</LocalFirstPrice></p>
              </>
            ) : priceError ? (
              <PriceError onRetry={handleRetryPrice} pageName={cohortName} />
            ) : (
              <PriceSkeleton />
            )}
          </div>
        )}
      </div>

      <ConsentCheckbox
        kind="terms"
        checked={termsAccepted}
        onChange={setTermsAccepted}
        error={submitAttempted && !termsAccepted ? "Please tick the box to agree before continuing" : undefined}
      />

      <Button className="w-full" size="lg" onClick={handleSubmit} disabled={isSubmitting || isLoading || (isSpecial && !page.specialCourse)}>
        {isSubmitting ? step || "Please wait..." : page.ctaLabel}
      </Button>
      <div className="text-center">
        <WhatsAppLink pageName={cohortName} />
      </div>
      <p className="text-xs text-gray-500 text-center">
        {isSpecial && page.payOnPage === false
          ? "Creates your STC Tutors account and registers you for the course - you pay later from your dashboard."
          : isSpecial && (specialPrice?.amount ?? 0) === 0
            ? "Creates your STC Tutors account and enrols you in the course."
            : `Creates your STC Tutors account${needsCourseChoice ? ", then a quick course pick, " : " and takes you straight "}to secure payment.`} We&apos;ll also email you a link to verify your address - no need to click it before paying.
      </p>
      <PaymentConsentModal open={showConsent} onAgree={handleAgreeToPay} onOpenChange={setShowConsent} isSubmitting={isPaying} />
    </div>
  );
}
