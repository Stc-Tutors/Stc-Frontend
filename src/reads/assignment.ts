import fetchAPI, { type ApiResponse } from "#fetch";
import { Assignment, AssignmentProgressDetail, AssignmentWithProgress, MyAssignmentRow } from "@/types/assignment";

export async function GetMyAssignmentsAction(): Promise<[ApiResponse<MyAssignmentRow[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/assignments/mine",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<MyAssignmentRow[]>) : null;
  return [resData, error];
}

export async function GetCourseAssignmentsAction(
  courseId: string
): Promise<[ApiResponse<Assignment[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/assignments/course/${courseId}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Assignment[]>) : null;
  return [resData, error];
}

export async function GetAssignmentAction(id: string): Promise<[ApiResponse<Assignment> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/assignments/${id}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Assignment>) : null;
  return [resData, error];
}

export async function GetPendingAssignmentsForAdminAction(): Promise<[ApiResponse<Assignment[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/assignments/admin/pending",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Assignment[]>) : null;
  return [resData, error];
}

export async function GetAllAssignmentsForAdminAction(filters: {
  q?: string;
  status?: string;
  state?: string;
}): Promise<[ApiResponse<AssignmentWithProgress[]> | null, string | null]> {
  const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => !!v) as [string, string][]).toString();
  const [res, error] = await fetchAPI({
    url: `/assignments/admin/all${query ? `?${query}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<AssignmentWithProgress[]>) : null;
  return [resData, error];
}

export async function GetAssignmentProgressForAdminAction(id: string): Promise<[ApiResponse<AssignmentProgressDetail> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/assignments/admin/${id}/progress`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<AssignmentProgressDetail>) : null;
  return [resData, error];
}
