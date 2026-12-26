import fetchAPI, { type ApiResponse } from "#fetch";
import type { AllocationStatus } from "@/server/enrollment-allocation";

// Why a student can or cannot be allocated yet - see stcbe's AllocationStatusService.
export async function GetAllocationStatusAction(studentId: string): Promise<[ApiResponse<AllocationStatus> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/enrollments/${studentId}/allocation-status`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<AllocationStatus>) : null;
  return [resData, error];
}
