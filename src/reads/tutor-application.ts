import fetchAPI, { type ApiResponse } from "#fetch";
import { TutorApplication, TutorApplicationStatus, TutorApplicationStatusSummary, TutorSearchResult, ReferenceInfo } from "@/types/tutor-application";
import { Message } from "@/types/message";

export async function GetTutorApplicationsAction(
  status?: TutorApplicationStatus,
  filters?: Record<string, string>
): Promise<[ApiResponse<TutorApplication[]> | null, string | null]> {
  const query = new URLSearchParams({ ...(status ? { status } : {}), ...(filters ?? {}) }).toString();
  const [res, error] = await fetchAPI({
    url: `/tutor-applications${query ? `?${query}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorApplication[]>) : null;
  return [resData, error];
}

// Gov ID / cert-proof upload as Cloudinary's `authenticated` delivery type
// (see stcbe's uploads.controller.ts) - the stored URL can't be turned into
// a forced download client-side (splicing fl_attachment into it invalidates
// its signature), so a fresh one has to be minted server-side per request.
// Reviewer-only (same authorization as viewing the application itself) -
// don't call this from the applicant's own MyApplicationRecord view.
export async function GetGovIdDownloadUrlAction(
  applicationId: string
): Promise<[ApiResponse<{ url: string }> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/tutor-applications/${applicationId}/gov-id-download-url`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<{ url: string }>) : null;
  return [resData, error];
}

export async function GetCertProofDownloadUrlAction(
  applicationId: string,
  index: number
): Promise<[ApiResponse<{ url: string }> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/tutor-applications/${applicationId}/cert-proof-download-url/${index}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<{ url: string }>) : null;
  return [resData, error];
}

// Public, token-gated - see stcbe's tutor-reference.middleware.ts. Called
// from the unauthenticated /reference/[applicationId]/[slot] page a
// reference lands on from the reference-check email's link.
export async function GetReferenceInfoAction(
  applicationId: string,
  slot: 1 | 2,
  token: string
): Promise<[ApiResponse<ReferenceInfo> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/tutor-applications/${applicationId}/reference/${slot}?token=${encodeURIComponent(token)}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ReferenceInfo>) : null;
  return [resData, error];
}

export async function GetTutorApplicationDraftAction(
  id: string,
  draftToken: string
): Promise<[ApiResponse<TutorApplication> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/tutor-applications/${id}/draft`,
    request: {
      method: "GET",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${draftToken}` },
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorApplication>) : null;
  return [resData, error];
}

export async function SearchTutorsForReferralAction(
  id: string,
  draftToken: string,
  query: string
): Promise<[ApiResponse<TutorSearchResult[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/tutor-applications/${id}/tutor-search?q=${encodeURIComponent(query)}`,
    request: {
      method: "GET",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${draftToken}` },
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorSearchResult[]>) : null;
  return [resData, error];
}

// A real logged-in TUTOR's own submitted application record -
// crossCuttingRequirements.fullVisibilityPrinciple: every field captured at
// registration must also be visible on the tutor's own profile.
export async function GetMyTutorApplicationAction(): Promise<[ApiResponse<TutorApplication> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/tutor-applications/mine",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorApplication>) : null;
  return [resData, error];
}

// --- Applicant-facing status + support, post-submission ---
// Gated by a separate, longer-lived `statusToken` (returned alongside the
// step10 submit response) - not the draft token, and not a normal login
// session, since PENDING_APPROVAL accounts still can't log in normally.

export async function GetTutorApplicationStatusAction(
  id: string,
  statusToken: string
): Promise<[ApiResponse<TutorApplicationStatusSummary> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/tutor-applications/${id}/status`,
    request: {
      method: "GET",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${statusToken}` },
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorApplicationStatusSummary>) : null;
  return [resData, error];
}

export async function GetTutorApplicationSupportMessagesAction(
  id: string,
  statusToken: string
): Promise<[ApiResponse<Message[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/tutor-applications/${id}/support-messages`,
    request: {
      method: "GET",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${statusToken}` },
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Message[]>) : null;
  return [resData, error];
}
