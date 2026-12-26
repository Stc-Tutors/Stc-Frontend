import fetchAPI, { type ApiResponse } from "#fetch";
import type { SessionForReview } from "@/types/session-review";
import type { TutorChangeRequest } from "@/types/tutor-change-request";
import type { StudentPenaltyCharge, TutorNoShowReport, TutorNoShowReportStatus } from "@/types/penalty-admin";
import type { User } from "@/types/user";

// Actions behind Admin > Approvals. Same endpoints the Super Admin app uses; the backend enforces which permission each needs.

export async function GetTutorNoShowReportsAction(
  status?: TutorNoShowReportStatus
): Promise<[ApiResponse<TutorNoShowReport[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/penalty/admin/reports${status ? `?status=${status}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorNoShowReport[]>) : null;
  return [resData, error];
}

// Staff review queue - a family disputing a no-show/late-cancel/
// late-reschedule charge on their account.
export async function GetPenaltyAppealsAction(): Promise<[ApiResponse<StudentPenaltyCharge[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/penalty/admin/appeals",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<StudentPenaltyCharge[]>) : null;
  return [resData, error];
}

export async function GetPendingTutorChangeRequestsAction(): Promise<
  [ApiResponse<TutorChangeRequest[]> | null, string | null]
> {
  const [res, error] = await fetchAPI({
    url: "/tutor-change-requests/pending",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<TutorChangeRequest[]>) : null;
  return [resData, error];
}

export async function GetSessionsForReviewAction(
  bucket: "upcoming" | "ongoing" | "completed"
): Promise<[ApiResponse<SessionForReview[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/admin/sessions?bucket=${bucket}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<SessionForReview[]>) : null;
  return [resData, error];
}

export async function GetTutorsForChangeAction(): Promise<[ApiResponse<User[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/users?role=TUTOR&limit=1000",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<User[]>) : null;
  return [resData, error];
}
