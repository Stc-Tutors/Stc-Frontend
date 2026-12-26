import fetchAPI, { type ApiResponse } from "#fetch";
import { JobOpeningQuestion } from "@/types/content";

// A JobOpening's own extra apply-form questions (if any) - active only.
export async function GetJobOpeningQuestionsAction(
  jobOpeningId: string
): Promise<[ApiResponse<JobOpeningQuestion[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/public/job-openings/${jobOpeningId}/questions`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<JobOpeningQuestion[]>) : null;
  return [resData, error];
}
