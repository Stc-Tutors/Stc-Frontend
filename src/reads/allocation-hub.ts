import type { User } from "@/types/user";
import fetchAPI, { type ApiResponse } from "#fetch";
import { AdminOversightAllocation, AllocationHubSummary, SubjectEnrollment, TutorPendingAssignment, SubjectEnrollmentStatus, SuggestedTutor, TutorTeachingSummary } from "@/types/allocation-hub";

export async function GetAllocationSummaryAction(): Promise<
  [ApiResponse<AllocationHubSummary> | null, string | null]
> {
  const [res, error] = await fetchAPI({
    url: "/allocation-hub/summary",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<AllocationHubSummary>) : null;
  return [resData, error];
}

export async function ListAllocationEnrollmentsAction(
  params?: {
    status?: SubjectEnrollmentStatus;
    statuses?: SubjectEnrollmentStatus[];
    subject?: string;
    search?: string;
    classGroup?: string;
  }
): Promise<[ApiResponse<SubjectEnrollment[]> | null, string | null]> {
  const { statuses, ...rest } = params ?? {};
  const query = new URLSearchParams(
    Object.entries(rest).filter(([, v]) => !!v) as [string, string][]
  );
  if (statuses && statuses.length > 0) query.set("statuses", statuses.join(","));
  const queryString = query.toString();
  const [res, error] = await fetchAPI({
    url: `/allocation-hub/enrollments${queryString ? `?${queryString}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<SubjectEnrollment[]>) : null;
  return [resData, error];
}

export async function ListUnmanagedOversightAction(
  params?: { subject?: string; search?: string }
): Promise<[ApiResponse<SubjectEnrollment[]> | null, string | null]> {
  const query = new URLSearchParams(
    Object.entries(params ?? {}).filter(([, v]) => !!v) as [string, string][]
  ).toString();
  const [res, error] = await fetchAPI({
    url: `/allocation-hub/oversight/unmanaged${query ? `?${query}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<SubjectEnrollment[]>) : null;
  return [resData, error];
}

export async function GetOversightRosterForAdminAction(
  adminId: string
): Promise<[ApiResponse<AdminOversightAllocation[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/allocation-hub/oversight/admin/${adminId}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<AdminOversightAllocation[]>) : null;
  return [resData, error];
}

// Who a tutor is eligible to teach is TutorAllocation, not Course - see
// GetTutorAllocationAction. This just lists who's already been assigned to
// them for a given subject (empty if nobody has yet).
export async function ListAssignedForTutorSubjectAction(
  tutorId: string,
  subject: string
): Promise<[ApiResponse<SubjectEnrollment[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/allocation-hub/tutors/${tutorId}/assigned-enrollments?subject=${encodeURIComponent(subject)}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<SubjectEnrollment[]>) : null;
  return [resData, error];
}

export async function GetTutorTeachingSummaryAction(
  tutorId: string
): Promise<[ApiResponse<TutorTeachingSummary> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/allocation-hub/tutors/${tutorId}/teaching-summary`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<TutorTeachingSummary>) : null;
  return [resData, error];
}

// Candidate tutors for one SubjectEnrollment, ranked conflict-free-first -
// see stcbe's AllocationHubService.suggestTutors.
export async function GetSuggestedTutorsAction(
  subjectEnrollmentId: string
): Promise<[ApiResponse<SuggestedTutor[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/allocation-hub/subject-enrollments/${subjectEnrollmentId}/suggested-tutors`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<SuggestedTutor[]>) : null;
  return [resData, error];
}

// Tutor-facing: their own proposed-but-not-yet-decided assignments
// (PENDING_TUTOR_ACCEPTANCE) - see AllocationHubService.
// listPendingAcceptanceForTutor.
export async function GetMyPendingAssignmentsAction(): Promise<
  [ApiResponse<TutorPendingAssignment[]> | null, string | null]
> {
  const [res, error] = await fetchAPI({
    url: "/allocation-hub/my-pending-assignments",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<TutorPendingAssignment[]>) : null;
  return [resData, error];
}

// Tutors who may be given THIS subject (fully approved, active, allocated to it), searched by name on the server.
export async function SearchEligibleTutorsAction(
  subjectEnrollmentId: string,
  search?: string,
  // Availability / profile filters - see components/tutor-filters.
  tutorFilters?: Record<string, string>
): Promise<[ApiResponse<User[]> | null, string | null]> {
  const query = new URLSearchParams({ ...(search ? { search } : {}), ...(tutorFilters ?? {}) }).toString();
  const [res, error] = await fetchAPI({
    url: `/allocation-hub/subject-enrollments/${subjectEnrollmentId}/eligible-tutors${query ? `?${query}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<User[]>) : null;
  return [resData, error];
}
