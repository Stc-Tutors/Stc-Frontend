export enum UserRole {
  STUDENT = "STUDENT",
  PARENT = "PARENT",
  TUTOR = "TUTOR",
  HOD = "HOD",
  STC_ADMIN = "STC_ADMIN",
  TUTOR_ADMIN = "TUTOR_ADMIN",
  SUPER_ADMIN = "SUPER_ADMIN",
  ALMIGHTY_ADMIN = "ALMIGHTY_ADMIN",
  // Runs their own tutoring service on STC (organisation or individual) - dashboard at /lms-home/org.
  ORG_OWNER = "ORG_OWNER",
  // An organisation's staff member - uses the parts of /lms-home/org the owner ticked (orgPermissions).
  ORG_STAFF = "ORG_STAFF",
}

export enum UserStatus {
  ACTIVE = "ACTIVE",
  SUSPENDED = "SUSPENDED",
  PENDING_APPROVAL = "PENDING_APPROVAL",
  DEACTIVATED = "DEACTIVATED",
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  // Omitted entirely by the backend for viewers who aren't authorized to see
  // it (TUTOR/TUTOR_ADMIN, or STC_ADMIN without VIEW_CONTACT_INFO), and for
  // student-ID (email-less child) accounts - never assume presence.
  email?: string;
  role: UserRole;
  status?: UserStatus;
  // The organisation storefront this account belongs to (its owner, one of its tutors, or a family that joined from its page).
  organization?: string;
  // ORG_STAFF only: OrgStaffPermission values.
  orgPermissions?: string[];
  // ORG_STAFF head of department: the organisation tutors they oversee.
  orgHodTutorIds?: string[];
  emailVerified?: boolean;
  phone?: string;
  address?: string;
  createdAt?: string;
  // Attached by the admin user lists only - from the tutor profile, the child record, or (parents) their children.
  country?: string;
  profilePicture?: string;
  avatarUrl?: string;
  joinedDate: string;
  // Set for parent-created child accounts (e.g. "STC-2026-0041") - the login
  // identifier used in place of email.
  studentId?: string;
  // Whether this user has accepted the current Terms & Conditions version -
  // only present on GET /users/me; drives the mandatory T&C modal.
  termsAccepted?: boolean;
  // Opt-out for the offline-message email nudge (see stcbe's
  // MessageEmailNotificationJob). Defaults true.
  messagingEmailNotifications?: boolean;
  // Referrer's User id, set once at registration (from a `?ref=` link) or
  // via POST /referrals/apply-code - never reassignable after that (see
  // stcbe's ReferralService.applyReferralCode, which 400s on a second
  // attempt). Presence alone is enough for the UI to know "already
  // referred, don't ask again" without needing the referrer's identity.
  referredBy?: string;
  // Whether this user has clicked through (or skipped) the first-login
  // product walkthrough - drives OnboardingTour. Defaults false server-side.
  hasCompletedTour?: boolean;
}

// A tutor applicant who's still PENDING_APPROVAL (drafting or flagged for
// more info) logs in successfully but gets no normal session `token` - see
// AuthService.loginPendingTutor. `draftToken` resumes the wizard
// (tutor-application-context.tsx), `statusToken` unlocks the status/support
// page (tutor-application-status.tsx) - only one of the two is ever present,
// matching whichever tutorApplicationStatus came back.
export interface UserLogin {
  token?: string;
  user: User;
  tutorApplicationStatus?: "DRAFT" | "NEEDS_MORE_INFO";
  tutorApplicationId?: string;
  tutorApplicationCurrentStep?: number;
  draftToken?: string;
  statusToken?: string;
}

export interface IUserLogin {
  email: string;
  role: UserRole;
  password: string;
}

// Mirrors stcbe's SignupAgeBand: under 16, 16-17, 18 or older.
export type StudentAgeBand = "PARENT_ONLY" | "NEEDS_CONSENT" | "ADULT";

export interface IUserSignup {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  password: string;
  // Referrer's User id, carried over from the `ref` query param on a
  // referral link (e.g. /auth/register?ref=<referrer id>).
  ref?: string;
  // STUDENT signups: drives the under-16 / 16-17 / 18+ rules on the server.
  dateOfBirth?: string;
  // Campaign pages (/go/<slug>) only: a learner registering themselves picks an age range instead of a birth date.
  ageBand?: StudentAgeBand;
  parentEmail?: string;
  // Slug of the organisation storefront (/go/<slug>) the family signed up from - links the account to that organisation.
  organizationSlug?: string;
}