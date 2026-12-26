import fetchAPI, { type ApiResponse } from "#fetch";
import { TutorProfile } from "@/types/tutor-profile";
import type { TutorProfileEditRequest } from "@/server/tutor-profile";

export async function GetMyTutorProfileAction(): Promise<[ApiResponse<TutorProfile> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/tutor-profile/me",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorProfile>) : null;
  return [resData, error];
}

export async function GetMyPendingTutorProfileEditAction(): Promise<
  [ApiResponse<TutorProfileEditRequest | null> | null, string | null]
> {
  const [res, error] = await fetchAPI({
    url: "/tutor-profile/me/pending-edit",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorProfileEditRequest | null>) : null;
  return [resData, error];
}

// Admin review queue - see stcbe's TutorProfileService.listPendingEdits.
// Gated on AdminPermission.APPROVE_TUTOR_PROFILE_EDITS (HOD/SUPER_ADMIN/
// ALMIGHTY_ADMIN always pass).
export async function ListPendingTutorProfileEditsAction(): Promise<
  [ApiResponse<TutorProfileEditRequest[]> | null, string | null]
> {
  const [res, error] = await fetchAPI({
    url: "/tutor-profile/admin/edits",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorProfileEditRequest[]>) : null;
  return [resData, error];
}

export async function GetTutorProfileAction(tutorId: string): Promise<[ApiResponse<TutorProfile> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/tutor-profile/${tutorId}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorProfile>) : null;
  return [resData, error];
}
