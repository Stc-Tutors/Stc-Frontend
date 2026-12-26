import { type ApiResponse } from "#fetch";
import type { OrgAgreement, OrgBranding, OrgHodTutorCard, OrgHodProgressRow, OrgStaffOverview, OrgCourse, MyOrganization, OrgLearner, OrgModuleMenu, OrgStatement, OrgPlanCatalogue, OrgPlanOverview, OrgAllocationRow, OrgTutorOverview, PublicOrgPage } from "@/types/organization";
import type { Lesson } from "@/types/lesson";
import { read } from "@/lib/read";

type Result<T> = Promise<[ApiResponse<T> | null, string | null]>;

// ---- public ----

export async function GetPublicOrgPageAction(slug: string): Result<PublicOrgPage> {
  return read<PublicOrgPage>(`/organizations/public/${encodeURIComponent(slug)}`);
}

export async function GetOrgModuleMenuAction(): Result<OrgModuleMenu> {
  return read<OrgModuleMenu>("/organizations/module-menu");
}

export async function CheckOrgSlugAction(slug: string): Result<{ slug: string; available: boolean; problem: string | null }> {
  return read(`/organizations/check-slug?slug=${encodeURIComponent(slug)}`);
}

// ---- the owner's dashboard ----

// Any signed-in account: its organisation's LMS look, or null.
export async function GetMyOrgBrandingAction(): Result<OrgBranding | null> {
  return read<OrgBranding | null>("/organizations/my-branding");
}

export async function GetMyOrganizationAction(): Result<MyOrganization> {
  return read<MyOrganization>("/organizations/me");
}

export async function GetOrgLearnersAction(): Result<{ fullInfo: boolean; learners: OrgLearner[] }> {
  return read("/organizations/me/learners");
}

export async function GetOrgStatementAction(month?: string): Result<OrgStatement> {
  return read<OrgStatement>(`/organizations/me/statement${month ? `?month=${encodeURIComponent(month)}` : ""}`);
}

// ---- the organisation's own tutors ----

export async function GetOrgTutorsAction(): Result<OrgTutorOverview> {
  return read<OrgTutorOverview>("/organizations/me/tutors");
}

export async function GetOrgAllocationsAction(): Result<{ waiting: OrgAllocationRow[]; inProgress: OrgAllocationRow[] }> {
  return read("/organizations/me/allocations");
}

export async function GetMyOrgAgreementsAction(): Result<OrgAgreement[]> {
  return read("/organizations/me/agreements");
}

// ---- monthly plans ----

export async function GetOrgPlanCatalogueAction(country?: string): Result<OrgPlanCatalogue> {
  return read(`/organizations/plans${country ? `?country=${encodeURIComponent(country)}` : ""}`);
}

export async function GetMyOrgPlanAction(): Result<OrgPlanOverview> {
  return read("/organizations/me/plan");
}

// ---- the organisation's own courses ----

export async function GetOrgCoursesAction(): Result<OrgCourse[]> {
  return read("/organizations/me/courses");
}

// ---- staff (owner manages; the invited person accepts from the emailed link) ----

export async function GetOrgStaffAction(): Result<OrgStaffOverview> {
  return read<OrgStaffOverview>("/organizations/me/staff");
}

export async function GetOrgHodTutorsAction(): Result<OrgHodTutorCard[]> {
  return read<OrgHodTutorCard[]>("/organizations/me/hod/tutors");
}

export async function GetOrgHodSessionsAction(bucket: "upcoming" | "ongoing" | "completed"): Result<Lesson[]> {
  return read<Lesson[]>(`/organizations/me/hod/sessions?bucket=${bucket}`);
}

export async function GetOrgHodProgressAction(): Result<OrgHodProgressRow[]> {
  return read<OrgHodProgressRow[]>("/organizations/me/hod/progress");
}

// ---- revenue share (public), directory (public), in-app usage and recordings (organisation) ----

export async function GetPublicRevenueShareAction(): Result<import("@/types/organization").PublicRevenueShare> {
  return read("/organizations/revenue-share");
}

export async function GetOrgDirectoryAction(): Result<import("@/types/organization").OrgDirectoryEntry[]> {
  return read("/organizations/directory");
}

export async function GetMyOrgUsageAction(month?: string): Result<import("@/types/organization").OrgUsageLog> {
  return read(`/organizations/me/usage${month ? `?month=${month}` : ""}`);
}

export async function GetMyOrgRecordingsAction(): Result<{ since: string; recordings: import("@/types/organization").OrgRecordingRow[] }> {
  return read("/organizations/me/recordings");
}
