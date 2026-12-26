import fetchAPI, { type ApiResponse } from "#fetch";
import { Child } from "@/types/child";
import { ChildEnrollmentsResponse } from "@/types/student";

// A self-registered student's own profile (the details they entered in the
// enrollment wizard's Student Information step) - `data` is null until their
// first enrollment. STUDENT-only on the backend; a parent uses
// GetLinkedStudentsAction to see their children instead.
export async function GetMyChildProfileAction(): Promise<[ApiResponse<Child | null> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/children/mine`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Child | null>) : null;
  return [resData, error];
}

export async function GetChildAction(id: string): Promise<[ApiResponse<Child> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/children/${id}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Child>) : null;
  return [resData, error];
}

// Every enrollment this child has (each with its own status/schedule/
// serviceDetails) plus every payment made against any of them - the
// one-Child-many-enrollments admin profile view.
export async function GetChildEnrollmentsAction(
  id: string
): Promise<[ApiResponse<ChildEnrollmentsResponse> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/children/${id}/enrollments`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ChildEnrollmentsResponse>) : null;
  return [resData, error];
}
