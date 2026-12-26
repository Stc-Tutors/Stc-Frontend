import fetchAPI, { type ApiResponse } from "#fetch";
import type { PublicSpecialCourse } from "@/server/special-course";

export async function GetSpecialCourseByTokenAction(
  token: string
): Promise<[ApiResponse<PublicSpecialCourse> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/public/special-courses/${token}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<PublicSpecialCourse>) : null;
  return [resData, error];
}
