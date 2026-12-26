import fetchAPI, { type ApiResponse } from "#fetch";
import { Submission } from "@/types/submission";

export async function GetSubmissionsForAssignmentAction(
  assignmentId: string
): Promise<[ApiResponse<Submission[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/submissions/assignment/${assignmentId}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Submission[]>) : null;
  return [resData, error];
}

export async function GetMySubmissionsAction(): Promise<[ApiResponse<Submission[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/submissions/mine",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Submission[]>) : null;
  return [resData, error];
}
