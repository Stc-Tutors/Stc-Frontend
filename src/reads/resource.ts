import fetchAPI, { type ApiResponse } from "#fetch";
import { CourseResource, ResourceStatus } from "@/types/resource";

export async function GetResourcesByCourseAction(
  courseId: string
): Promise<[ApiResponse<CourseResource[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/resources/course/${courseId}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<CourseResource[]>) : null;
  return [resData, error];
}

export async function GetMyResourcesAction(): Promise<[ApiResponse<CourseResource[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/resources/mine`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<CourseResource[]>) : null;
  return [resData, error];
}

// Every resource visible to the current student/parent across all three
// target modes at once (course/subject/students) - see stcbe's
// ResourceService.getForLearner. Unlike GetResourcesByCourseAction, this
// isn't scoped to one course, so it also surfaces subject-wide and
// directly-targeted resources with no course of their own.
export async function GetResourcesForMeAction(): Promise<[ApiResponse<CourseResource[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/resources/for-me`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<CourseResource[]>) : null;
  return [resData, error];
}

export async function GetResourcesForAdminAction(
  status?: ResourceStatus
): Promise<[ApiResponse<CourseResource[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/resources/admin/all${status ? `?status=${status}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<CourseResource[]>) : null;
  return [resData, error];
}
