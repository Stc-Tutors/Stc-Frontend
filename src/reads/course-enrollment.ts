import fetchAPI, { type ApiResponse } from "#fetch";
import { CourseEnrollment } from "@/types/course-enrollment";
import type { ExtensionQuote } from "@/server/course-enrollment";

// A course's enrolled roster - tutor/HOD/admin who manages the course only.
export async function GetCourseEnrollmentsAction(
  courseId: string
): Promise<[ApiResponse<CourseEnrollment[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/course-enrollments/course/${courseId}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<CourseEnrollment[]>) : null;
  return [resData, error];
}

export async function GetStudentCoursesAction(
  studentId: string
): Promise<[ApiResponse<CourseEnrollment[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/course-enrollments/student/${studentId}`,
    request: {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<CourseEnrollment[]>) : null;
  return [resData, error];
}

// What N more weeks of an existing one-on-one service would cost.
export async function GetExtensionQuoteAction(
  studentId: string,
  courseId: string,
  weeks: number
): Promise<[ApiResponse<ExtensionQuote> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/course-enrollments/extension-quote?studentId=${encodeURIComponent(studentId)}&courseId=${encodeURIComponent(courseId)}&weeks=${weeks}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<ExtensionQuote>) : null;
  return [resData, error];
}
