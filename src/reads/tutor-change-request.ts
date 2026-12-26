import fetchAPI, { type ApiResponse } from "#fetch";
import type { TutorChangeRequest } from "@/server/tutor-change-request";

// The family's own submitted requests (any status), so they can see where
// things stand rather than only finding out via notification.
export async function GetMyTutorChangeRequestsAction(): Promise<
  [ApiResponse<TutorChangeRequest[]> | null, string | null]
> {
  const [res, error] = await fetchAPI({
    url: "/tutor-change-requests/mine",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorChangeRequest[]>) : null;
  return [resData, error];
}
