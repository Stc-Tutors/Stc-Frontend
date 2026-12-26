import fetchAPI, { type ApiResponse } from "#fetch";
import { Student } from "@/types/student";

export async function GetEnrollmentsAction(): Promise<[ApiResponse<Student[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/enrollments",
    request: {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Student[] | []>) : null;

  return [resData, error];
}

export async function GetLinkedStudentsAction(): Promise<[ApiResponse<Student[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/enrollments/mine/linked-students",
    request: {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Student[]>) : null;

  return [resData, error];
}

export async function GetEnrollmentAction(id: string): Promise<[ApiResponse<Student> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/enrollments/${id}`,
    request: {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Student>) : null;

  return [resData, error];
}

// Admin queue - one-on-one enrollments whose submitted schedule still needs
// a decision (approve as-is, or propose a different one via schedule-proposals).
export async function GetPendingScheduleReviewsAction(): Promise<[ApiResponse<Student[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/enrollments/schedule-review/pending",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Student[]>) : null;
  return [resData, error];
}
