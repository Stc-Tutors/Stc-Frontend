// Mirrors stcbe's src/core/interfaces/organization.ts - organisations/individuals running their own tutoring service on STC.

export type OrganizationKind = "ORGANIZATION" | "INDIVIDUAL";
export type OrganizationStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED" | "WINDING_DOWN" | "ENDED";
export type OrgChangeType = "CONTENT" | "MODULES";
export type OrgHeadingFont = "MODERN" | "CLASSIC" | "FRIENDLY" | "BOLD";
export type OrgCornerStyle = "ROUNDED" | "SOFT" | "SQUARE";
export type OrgChangeStatus = "PENDING" | "APPROVED" | "REJECTED" | "WITHDRAWN";

export type OrgModuleKey =
  | "STC_TUTORS"
  | "STC_MARKETING"
  | "FULL_STUDENT_INFO"
  | "STUDENT_MANAGEMENT"
  | "CLASS_RECORDINGS"
  | "STC_EXAMS"
  | "OWN_BRANDING"
  | "CERTIFICATES"
  | "PRIORITY_SUPPORT";

export interface OrgModuleOption {
  key: OrgModuleKey;
  label: string;
  description: string;
  percent: number;
  enabled: boolean;
}

export interface OrgModuleMenu {
  basePercent: number;
  capPercent: number;
  baseIncludes: string[];
  modules: OrgModuleOption[];
}

export interface OrgLandingItem {
  title: string;
  description?: string;
}
export interface OrgTestimonial {
  name: string;
  role?: string;
  quote: string;
}
export interface OrgFaq {
  question: string;
  answer: string;
}

export interface OrgLandingContent {
  heroHeading?: string;
  heroSubheading?: string;
  heroImageUrl?: string;
  ctaLabel?: string;
  aboutHeading?: string;
  aboutBody?: string;
  services?: OrgLandingItem[];
  features?: OrgLandingItem[];
  testimonials?: OrgTestimonial[];
  faqs?: OrgFaq[];
  contactEmail?: string;
  contactPhone?: string;
  whatsapp?: string;
  address?: string;
  // Branding - shown on the public page, the families' LMS and their emails only while the organisation has OWN_BRANDING.
  logoUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  headingFont?: OrgHeadingFont;
  cornerStyle?: OrgCornerStyle;
  seoTitle?: string;
  seoDescription?: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  kind: OrganizationKind;
  status: OrganizationStatus;
  contactEmail: string;
  phone?: string;
  country?: string;
  description?: string;
  liveContent: OrgLandingContent;
  activeModules: OrgModuleKey[];
  // When each module was switched on (features that work per class, e.g. recordings, start from that date).
  moduleSince?: Partial<Record<OrgModuleKey, string>>;
  stcSharePercent: number;
  shareEffectiveFrom?: string;
  // Whose courses the organisation's families can buy in the Marketplace - set by STC. Missing means ORG_ONLY.
  marketplaceScope?: "ORG_ONLY" | "STC_ONLY" | "BOTH";
  // How the organisation pays STC. Missing = MODULES (joined on the module menu before revenue share).
  pricingModel?: OrgPricingModel;
  pricingModelChangedAt?: string;
  // The custom agreement with STC in force, if any. While set, the share and modules come from it.
  agreement?: string;
  // The stay on STC: ends on termEndsAt unless STC renews it, then winds down until booked lessons are done.
  termEndsAt?: string;
  leaveNoticeAt?: string;
  windDownStartedAt?: string;
  endedAt?: string;
  reviewNote?: string;
  createdAt: string;
}

export interface ShareLine {
  key: OrgModuleKey | "BASE";
  label: string;
  percent: number;
}

export interface ShareBreakdown {
  lines: ShareLine[];
  uncappedPercent: number;
  stcSharePercent: number;
  orgSharePercent: number;
  capped: boolean;
}

export interface OrgChangeRequest {
  id: string;
  organization: string;
  type: OrgChangeType;
  status: OrgChangeStatus;
  previous: Record<string, unknown>;
  proposed: Record<string, unknown>;
  reviewNote?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MyOrganization {
  organization: Organization;
  settings: OrgModuleMenu;
  currentShare: ShareBreakdown;
  pricing?: OrgPricingSummary;
  pendingContent: OrgChangeRequest | null;
  pendingModules: OrgChangeRequest | null;
  history: OrgChangeRequest[];
  // The custom agreement in force - while set, modules can't be changed from the dashboard.
  agreement: OrgAgreement | null;
  // Priority support: who at STC looks after the organisation.
  accountManager?: { id: string; name: string } | null;
}

export type OrgAgreementStatus = "AWAITING_ACCEPTANCE" | "ACCEPTED" | "DECLINED" | "WITHDRAWN" | "ENDED";

// Terms STC and the organisation agreed outside the platform, which the platform enforces once the owner accepts.
export interface OrgAgreement {
  id: string;
  reference: string;
  stcSharePercent: number;
  modules: OrgModuleKey[];
  startsAt: string;
  endsAt?: string;
  summary?: string;
  document?: { url: string; fileName: string };
  status: OrgAgreementStatus;
  respondedAt?: string;
  declineNote?: string;
  appliedAt?: string;
  endedAt?: string;
  endReason?: "EXPIRED" | "REPLACED" | "TERMINATED";
  endNote?: string;
  createdAt: string;
}

export interface OrgStatementTotals {
  currency: string;
  gross: number;
  stcShare: number;
  // VAT on STC's share, kept back from the organisation (revenue share only; 0 otherwise).
  vat: number;
  orgShare: number;
  payments: number;
  stcReferredPayments: number;
}

export type OrgPricingModel = "MODULES" | "REVENUE_SHARE" | "FLAT_PLAN";

export type OrgPlanKey = "SOLO" | "STARTER" | "GROWTH" | "BUSINESS" | "PREMIUM" | "ENTERPRISE";
export type OrgPlanBilling = "MONTHLY" | "ANNUAL";

// One plan priced in the organisation's currency (stcbe org-plans.ts OrgPlansService.catalogue).
export interface OrgPlanOption {
  key: OrgPlanKey;
  label: string;
  bestFor: string;
  limits: { students: number | null; tutors: number | null; courses: number | null; admins: number | null };
  headsOfDepartment: boolean;
  ownBranding: boolean;
  prioritySupport: boolean;
  monthly: number | null;
  annual: number | null;
  fromPrice: number | null;
  selfServe: boolean;
}

export interface OrgPlanCatalogue {
  currency: string;
  annualMonths: number;
  vatPercent: number;
  periodDays: number;
  overagePerStudent: number | null;
  // STC's in-app classroom, per participant-minute in this currency (null = not priced in it); inAppOffered = priced anywhere.
  inAppPerParticipantMinute?: number | null;
  inAppOffered?: boolean;
  plans: OrgPlanOption[];
}

export interface OrgSubscription {
  plan: OrgPlanKey;
  billing: OrgPlanBilling;
  currency: string;
  periodPrice: number;
  periodStart: string;
  periodEnd: string;
  scheduledChange?: { to: OrgPlanKey | "REVENUE_SHARE"; billing?: OrgPlanBilling; requestedAt: string };
  suspendedForNonPayment?: boolean;
}

export interface OrgPlanInvoice {
  id: string;
  number: string;
  kind: "START" | "RENEWAL" | "UPGRADE" | "OVERAGE" | "USAGE";
  // USAGE invoices: what was counted.
  participantMinutes?: number;
  inAppClasses?: number;
  plan: OrgPlanKey;
  billing: OrgPlanBilling;
  currency: string;
  periodStart?: string;
  periodEnd?: string;
  lines: { label: string; amount: number }[];
  subtotal: number;
  vatPercent: number;
  vat: number;
  total: number;
  status: "PENDING" | "PAID" | "VOID";
  dueAt: string;
  paidAt?: string;
  paidVia?: "GATEWAY" | "MANUAL";
  manualNote?: string;
  voidReason?: string;
}

export interface OrgPlanOverview {
  pricingModel: OrgPricingModel;
  subscription: OrgSubscription | null;
  enterprisePrice: { currency: string; monthly: number } | null;
  requestedPlan: { plan: OrgPlanKey; billing: OrgPlanBilling } | null;
  usage: { activeStudents: number; tutors: number } | null;
  catalogue: OrgPlanCatalogue;
  invoices: OrgPlanInvoice[];
  invoiceToPay?: OrgPlanInvoice;
}

// stcbe org-share.ts REVENUE_SHARE.
export interface OrgPricingSummary {
  model: OrgPricingModel;
  rates?: { ownNgnPercent: number; ownOtherPercent: number; stcReferredPercent: number; minimumFeeNgn: number };
  vatPercent?: number;
}

export interface OrgStatementPayment {
  id: string;
  date: string;
  family: string;
  familySource: "ORG" | "STC";
  description: string;
  currency: string;
  amount: number;
  stcShare: number;
  vat: number;
  orgShare: number;
}

export interface OrgStatement {
  period: { label: string; from: string; to: string };
  totals: OrgStatementTotals[];
  // Every payment in the month (older backends send none).
  payments?: OrgStatementPayment[];
  currentSharePercent: number;
  pricing?: OrgPricingSummary;
}

export interface OrgLearner {
  id: string;
  firstName: string;
  lastName: string;
  role: "PARENT" | "STUDENT";
  joinedAt: string;
  emailVerified: boolean;
  // STC: a family STC referred to you (contact details always masked).
  source?: "ORG" | "STC";
  email?: string;
  phone?: string;
}

export interface PublicOrgPage {
  id: string;
  name: string;
  slug: string;
  kind: OrganizationKind;
  content: OrgLandingContent;
}

// Same maths as stcbe's org-share.ts computeShare, for the live preview while ticking boxes. The server recalculates on submit
// and again on approval - this number is never trusted.
export function previewShare(menu: Pick<OrgModuleMenu, "basePercent" | "capPercent" | "modules">, picked: OrgModuleKey[]): ShareBreakdown {
  const lines: ShareLine[] = [{ key: "BASE", label: "Base package", percent: menu.basePercent }];
  for (const key of Array.from(new Set(picked))) {
    const m = menu.modules.find((o) => o.key === key);
    if (m) lines.push({ key, label: m.label, percent: m.percent });
  }
  const round2 = (n: number) => Math.round(n * 100) / 100;
  const uncappedPercent = round2(lines.reduce((s, l) => s + l.percent, 0));
  const stcSharePercent = round2(Math.min(uncappedPercent, menu.capPercent, 100));
  return { lines, uncappedPercent, stcSharePercent, orgSharePercent: round2(100 - stcSharePercent), capped: uncappedPercent > stcSharePercent };
}

// ---- the organisation's own tutors ----

export interface OrgTutorInvite {
  id: string;
  email: string;
  firstName?: string;
  status: "PENDING" | "USED" | "REVOKED";
  expiresAt: string;
  createdAt: string;
}

export interface OrgTutorApplicationRow {
  id: string;
  applicant: { firstName: string; lastName: string; email?: string } | null;
  status: string;
  orgReviewStatus?: "PENDING" | "APPROVED" | "REJECTED";
  orgReviewNote?: string;
  stage: string;
  submittedAt: string | null;
  qualifications?: string;
  yearsOfExperience?: number;
  countryOfResidence?: string;
  preferredLanguages?: string[];
  teaching: { service: string; subjects: string[]; levels: string[] }[];
}

export interface OrgTutorRow {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  avatarUrl?: string;
  ready: boolean;
  blockedReason: string | null;
  subjects: string[];
}

export interface OrgTutorOverview {
  organizationStatus: OrganizationStatus;
  invites: OrgTutorInvite[];
  applications: OrgTutorApplicationRow[];
  tutors: OrgTutorRow[];
}

export interface OrgAllocationRow {
  id: string;
  student: string;
  subject: string;
  serviceType?: string;
  isGroup: boolean;
  status: string;
  tutor?: string;
  createdAt: string;
}

export interface OrgAssignResult {
  subjectEnrollmentId: string;
  success: boolean;
  message: string;
}

// ---- the organisation's own courses ----

export type OrgCourseStatus = "DRAFT" | "PENDING_REVIEW" | "RECOMMENDED" | "PUBLISHED" | "ARCHIVED";
export type OrgCourseDeliveryMode = "EXTERNAL" | "LIVEKIT";

export interface OrgCountryPrice {
  country: string;
  currency: string;
  amount: number;
}

export interface OrgCourseFields {
  title: string;
  subtitle?: string;
  description: string;
  serviceType?: string | null;
  taxonomyNodeId?: string | null;
  category: string;
  language?: string;
  price: number;
  currency?: string;
  countryPrices?: OrgCountryPrice[];
  capacity?: number | null;
  defaultDeliveryMode?: OrgCourseDeliveryMode;
  // Learners who finish get a joint STC + organisation certificate of completion.
  certificateOnCompletion?: boolean;
  curriculumOutline?: { title: string; description?: string }[];
  learningOutcomes?: string[];
  targetAudience?: string[];
  requirements?: string[];
}

export interface OrgCourse extends OrgCourseFields {
  id: string;
  status: OrgCourseStatus;
  currency?: string;
  tutor?: { id?: string; _id?: string; firstName?: string; lastName?: string } | string | null;
  rejectionReason?: string;
  pendingRevision?: { changes: Partial<OrgCourseFields>; submittedAt: string };
  updatedAt?: string;
}

// The signed-in account's organisation look inside the LMS (GET /organizations/my-branding); null = STC's own look.
export interface OrgBranding {
  name: string;
  logoUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  headingFont?: OrgHeadingFont;
  cornerStyle?: OrgCornerStyle;
}

// ---- organisation staff (ORG_STAFF) ----
export type OrgStaffPermission = "PAGE" | "COURSES" | "TUTORS" | "ALLOCATIONS" | "LEARNERS" | "STATEMENTS" | "CERTIFICATES" | "MESSAGES" | "RECORDINGS";

export const ORG_STAFF_PERMISSION_LABELS: Record<OrgStaffPermission, { label: string; hint: string }> = {
  PAGE: { label: "Your page", hint: "Edit the page and send changes to STC" },
  COURSES: { label: "Courses", hint: "Create and edit your courses" },
  TUTORS: { label: "Tutors", hint: "Invite tutors and approve their applications" },
  ALLOCATIONS: { label: "Allocations", hint: "Match families with your tutors" },
  LEARNERS: { label: "Learners", hint: "See your families and their contact details" },
  STATEMENTS: { label: "Statements", hint: "See payments and your share" },
  CERTIFICATES: { label: "Certificates", hint: "Issue certificates of completion" },
  MESSAGES: { label: "Messages", hint: "Message your families and tutors" },
  RECORDINGS: { label: "Recordings", hint: "Watch recordings of your classes (Class recordings module)" },
};

export interface OrgStaffMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  active: boolean;
  permissions: OrgStaffPermission[];
  // Tutors this staff member oversees as head of department (empty = not an HOD).
  hodTutorIds: string[];
  joinedAt: string;
}

export interface OrgStaffInvite {
  id: string;
  email: string;
  firstName?: string;
  permissions: OrgStaffPermission[];
  expiresAt: string;
  createdAt: string;
}

export interface OrgStaffOverview {
  permissions: OrgStaffPermission[];
  staff: OrgStaffMember[];
  invites: OrgStaffInvite[];
}

// ---- heads of department ----
export interface OrgHodTutorCard {
  id: string;
  name: string;
  courses: number;
  learners: number;
  upcomingClasses: number;
  classesLast30Days: number;
  sessionsToReview: number;
}

export interface OrgHodProgressRow {
  courseEnrollmentId: string;
  learnerName: string;
  courseTitle: string;
  tutorName: string;
  status: string;
  progressPercent: number;
  attendanceRate: number | null;
  classesMarked: number;
  gradedScore: number | null;
}

// ---- revenue share rates (public), directory, in-app usage, recordings ----
export interface RevenueShareRates {
  ownNgnPercent: number;
  ownOtherPercent: number;
  stcReferredPercent: number;
  minimumFeeNgn: number;
}
export interface PublicRevenueShare {
  current: RevenueShareRates;
  next: (RevenueShareRates & { effectiveFrom: string }) | null;
  vatPercent: number;
}

export interface OrgDirectoryEntry {
  name: string;
  slug: string;
  kind: OrganizationKind;
  summary: string;
  subjects: string[];
  imageUrl?: string;
  logoUrl?: string;
  primaryColor?: string;
}

export interface OrgUsageLog {
  month: string;
  price: { currency: string; perParticipantMinute: number } | null;
  totals: { classes: number; participantMinutes: number; cost: number | null };
  vatPercent: number;
  classes: {
    lessonId: string;
    date: string;
    title: string;
    courseTitle: string;
    tutorName: string;
    status: string;
    scheduledMinutes: number;
    participants: { name: string; role: string; minutes: number }[];
    participantMinutes: number;
    cost: number | null;
  }[];
}

export interface OrgRecordingRow {
  lessonId: string;
  title: string;
  courseTitle: string;
  tutorName: string;
  date: string;
  durationMinutes: number;
  kind: "IN_APP" | "LINK";
  url?: string;
  expiresAt?: string;
}
