"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import type {
  OrgAgreement,
  OrgBranding,
  OrgStaffInvite,
  OrgHodTutorCard,
  OrgHodProgressRow,
  OrgStaffOverview,
  OrgStaffPermission,
  OrgCourse,
  OrgCourseFields,
  MyOrganization,
  Organization,
  OrgChangeRequest,
  OrganizationKind,
  OrgLandingContent,
  OrgLearner,
  OrgModuleKey,
  OrgModuleMenu,
  OrgStatement,
  OrgPlanBilling,
  OrgPlanCatalogue,
  OrgPlanKey,
  OrgPlanOverview,
  OrgAllocationRow,
  OrgAssignResult,
  OrgTutorInvite,
  OrgTutorOverview,
  PublicOrgPage,
  ShareBreakdown,
} from "@/types/organization";
import type { Lesson } from "@/types/lesson";

type Result<T> = Promise<[ApiResponse<T> | null, string | null]>;

async function call<T>(url: string, method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" = "GET", body?: unknown): Result<T> {
  const [res, error] = await fetchAPI({
    url,
    request: { method, headers: { "Content-Type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) },
  });
  if (!res) return [null, error];
  try {
    return [(await res.json()) as ApiResponse<T>, null];
  } catch {
    return [null, "Could not read the server response"];
  }
}

// ---- public ----

export async function GetPublicOrgPageAction(slug: string): Result<PublicOrgPage> {
  return call<PublicOrgPage>(`/organizations/public/${encodeURIComponent(slug)}`);
}

export async function GetOrgModuleMenuAction(): Result<OrgModuleMenu> {
  return call<OrgModuleMenu>("/organizations/module-menu");
}

export async function CheckOrgSlugAction(slug: string): Result<{ slug: string; available: boolean; problem: string | null }> {
  return call(`/organizations/check-slug?slug=${encodeURIComponent(slug)}`);
}

export async function RegisterOrganizationAction(data: {
  kind: OrganizationKind;
  name: string;
  slug: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  country?: string;
  description?: string;
  plan?: OrgPlanKey;
  billing?: OrgPlanBilling;
}): Result<{ organizationId: string }> {
  return call("/organizations/register", "POST", data);
}

export async function DescribeOrgTutorInviteAction(token: string): Result<{ organizationName: string; email: string; firstName?: string }> {
  return call(`/organizations/tutor-invite/${encodeURIComponent(token)}`);
}

// ---- the owner's dashboard ----

// Any signed-in account: its organisation's LMS look, or null.
export async function GetMyOrgBrandingAction(): Result<OrgBranding | null> {
  return call<OrgBranding | null>("/organizations/my-branding");
}

export async function GetMyOrganizationAction(): Result<MyOrganization> {
  return call<MyOrganization>("/organizations/me");
}

export async function PreviewOrgShareAction(modules: OrgModuleKey[]): Result<ShareBreakdown> {
  return call<ShareBreakdown>("/organizations/me/share-preview", "POST", { modules });
}

export async function SubmitOrgContentAction(content: OrgLandingContent): Result<OrgChangeRequest> {
  return call<OrgChangeRequest>("/organizations/me/content", "PUT", { content });
}

export async function SubmitOrgModulesAction(modules: OrgModuleKey[]): Result<OrgChangeRequest> {
  return call<OrgChangeRequest>("/organizations/me/modules", "PUT", { modules });
}

export async function WithdrawOrgChangeAction(id: string): Result<OrgChangeRequest> {
  return call<OrgChangeRequest>(`/organizations/me/changes/${id}/withdraw`, "PATCH");
}

export async function GetOrgLearnersAction(): Result<{ fullInfo: boolean; learners: OrgLearner[] }> {
  return call("/organizations/me/learners");
}

export async function GetOrgStatementAction(month?: string): Result<OrgStatement> {
  return call<OrgStatement>(`/organizations/me/statement${month ? `?month=${encodeURIComponent(month)}` : ""}`);
}

// ---- the organisation's own tutors ----

export async function GetOrgTutorsAction(): Result<OrgTutorOverview> {
  return call<OrgTutorOverview>("/organizations/me/tutors");
}

export async function InviteOrgTutorAction(email: string, firstName?: string): Result<OrgTutorInvite> {
  return call<OrgTutorInvite>("/organizations/me/tutor-invites", "POST", { email, ...(firstName ? { firstName } : {}) });
}

export async function RevokeOrgTutorInviteAction(id: string): Result<OrgTutorInvite> {
  return call<OrgTutorInvite>(`/organizations/me/tutor-invites/${id}/revoke`, "PATCH");
}

export async function DecideOrgTutorApplicationAction(id: string, approve: boolean, note?: string): Result<unknown> {
  return call(`/organizations/me/tutor-applications/${id}/decision`, "PATCH", { approve, note });
}

export async function GetOrgAllocationsAction(): Result<{ waiting: OrgAllocationRow[]; inProgress: OrgAllocationRow[] }> {
  return call("/organizations/me/allocations");
}

export async function OrgAssignTutorAction(subjectEnrollmentIds: string[], tutorId: string): Result<OrgAssignResult[]> {
  return call<OrgAssignResult[]>("/organizations/me/allocations/assign", "POST", { subjectEnrollmentIds, tutorId });
}

export async function GetMyOrgAgreementsAction(): Result<OrgAgreement[]> {
  return call("/organizations/me/agreements");
}

export async function RespondToOrgAgreementAction(id: string, accept: boolean, note?: string): Result<OrgAgreement> {
  return call(`/organizations/me/agreements/${encodeURIComponent(id)}/response`, "PATCH", { approve: accept, note });
}

export async function GiveOrgLeaveNoticeAction(reason?: string): Result<Organization> {
  return call("/organizations/me/leave-notice", "POST", { reason });
}

export async function WithdrawOrgLeaveNoticeAction(): Result<Organization> {
  return call("/organizations/me/leave-notice", "DELETE");
}

// ---- monthly plans ----

export async function GetOrgPlanCatalogueAction(country?: string): Result<OrgPlanCatalogue> {
  return call(`/organizations/plans${country ? `?country=${encodeURIComponent(country)}` : ""}`);
}

export async function GetMyOrgPlanAction(): Result<OrgPlanOverview> {
  return call("/organizations/me/plan");
}

export async function ChooseOrgPlanAction(plan: OrgPlanKey | "REVENUE_SHARE", billing: OrgPlanBilling): Result<OrgPlanOverview> {
  return call("/organizations/me/plan", "POST", { plan, billing });
}

export async function CancelScheduledOrgPlanAction(): Result<OrgPlanOverview> {
  return call("/organizations/me/plan/scheduled", "DELETE");
}

export async function PayOrgPlanInvoiceAction(invoiceId: string): Result<{ access_code: string; authorization_url: string; reference: string; gateway: "paystack" | "flutterwave" }> {
  return call(`/organizations/me/plan/invoices/${encodeURIComponent(invoiceId)}/pay`, "POST");
}

// ---- the organisation's own courses ----

export async function GetOrgCoursesAction(): Result<OrgCourse[]> {
  return call("/organizations/me/courses");
}

export async function CreateOrgCourseAction(data: Partial<OrgCourseFields> & { tutorId?: string | null }): Result<OrgCourse> {
  return call("/organizations/me/courses", "POST", data);
}

export async function UpdateOrgCourseAction(id: string, data: Partial<OrgCourseFields> & { tutorId?: string | null }): Result<OrgCourse> {
  return call(`/organizations/me/courses/${encodeURIComponent(id)}`, "PUT", data);
}

export async function SubmitOrgCourseAction(id: string): Result<OrgCourse> {
  return call(`/organizations/me/courses/${encodeURIComponent(id)}/submit`, "POST");
}

export async function WithdrawOrgCourseRevisionAction(id: string): Result<OrgCourse> {
  return call(`/organizations/me/courses/${encodeURIComponent(id)}/revision`, "DELETE");
}

export async function ArchiveOrgCourseAction(id: string): Result<OrgCourse> {
  return call(`/organizations/me/courses/${encodeURIComponent(id)}/archive`, "PATCH");
}

// ---- staff (owner manages; the invited person accepts from the emailed link) ----

export async function GetOrgStaffAction(): Result<OrgStaffOverview> {
  return call<OrgStaffOverview>("/organizations/me/staff");
}

export async function InviteOrgStaffAction(email: string, firstName: string | undefined, permissions: OrgStaffPermission[]): Result<OrgStaffInvite> {
  return call<OrgStaffInvite>("/organizations/me/staff/invites", "POST", { email, ...(firstName ? { firstName } : {}), permissions });
}

export async function RevokeOrgStaffInviteAction(id: string): Result<OrgStaffInvite> {
  return call<OrgStaffInvite>(`/organizations/me/staff/invites/${encodeURIComponent(id)}/revoke`, "PATCH");
}

export async function SetOrgStaffPermissionsAction(userId: string, permissions: OrgStaffPermission[]): Result<{ id: string; permissions: OrgStaffPermission[] }> {
  return call(`/organizations/me/staff/${encodeURIComponent(userId)}/permissions`, "PUT", { permissions });
}

export async function RemoveOrgStaffAction(userId: string): Result<{ id: string; active: boolean }> {
  return call(`/organizations/me/staff/${encodeURIComponent(userId)}`, "DELETE");
}

export async function DescribeOrgStaffInviteAction(token: string): Result<{ organizationName: string; email: string; firstName?: string; permissions: OrgStaffPermission[] }> {
  return call(`/organizations/staff-invite/${encodeURIComponent(token)}`);
}

export async function AcceptOrgStaffInviteAction(token: string, data: { firstName: string; lastName: string; password: string }): Result<{ email: string }> {
  return call(`/organizations/staff-invite/${encodeURIComponent(token)}`, "POST", data);
}

// ---- heads of department (and the owner, for all its tutors) ----

export async function SetOrgStaffHodAction(userId: string, tutorIds: string[]): Result<{ id: string; hodTutorIds: string[] }> {
  return call(`/organizations/me/staff/${encodeURIComponent(userId)}/hod`, "PUT", { tutorIds });
}

export async function GetOrgHodTutorsAction(): Result<OrgHodTutorCard[]> {
  return call<OrgHodTutorCard[]>("/organizations/me/hod/tutors");
}

export async function GetOrgHodSessionsAction(bucket: "upcoming" | "ongoing" | "completed"): Result<Lesson[]> {
  return call<Lesson[]>(`/organizations/me/hod/sessions?bucket=${bucket}`);
}

export async function GetOrgHodProgressAction(): Result<OrgHodProgressRow[]> {
  return call<OrgHodProgressRow[]>("/organizations/me/hod/progress");
}

export async function ApproveOrgHodSessionAction(lessonId: string): Result<Lesson> {
  return call<Lesson>(`/organizations/me/hod/sessions/${encodeURIComponent(lessonId)}/approve`, "PATCH");
}

export async function FlagOrgHodSessionAction(lessonId: string, reason: string): Result<Lesson> {
  return call<Lesson>(`/organizations/me/hod/sessions/${encodeURIComponent(lessonId)}/flag`, "PATCH", { reason });
}

// The organisation's own meeting link for a confirmed class of one of its families (every class of that subject uses it).
export async function SetOrgMeetingLinkAction(subjectEnrollmentId: string, meetingUrl: string): Result<unknown> {
  return call(`/organizations/me/allocations/${encodeURIComponent(subjectEnrollmentId)}/meeting-link`, "PATCH", { meetingUrl });
}

// ---- revenue share (public), directory (public), in-app usage and recordings (organisation) ----

export async function GetPublicRevenueShareAction(): Result<import("@/types/organization").PublicRevenueShare> {
  return call("/organizations/revenue-share");
}

export async function GetOrgDirectoryAction(): Result<import("@/types/organization").OrgDirectoryEntry[]> {
  return call("/organizations/directory");
}

export async function GetMyOrgUsageAction(month?: string): Result<import("@/types/organization").OrgUsageLog> {
  return call(`/organizations/me/usage${month ? `?month=${month}` : ""}`);
}

export async function GetMyOrgRecordingsAction(): Result<{ since: string; recordings: import("@/types/organization").OrgRecordingRow[] }> {
  return call("/organizations/me/recordings");
}
