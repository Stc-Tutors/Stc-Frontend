import fetchAPI, { type ApiResponse } from "#fetch";
import { Attendance } from "@/types/attendance";

export async function GetStudentAttendanceAction(
  studentId: string
): Promise<[ApiResponse<Attendance[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/attendance/student/${studentId}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Attendance[]>) : null;
  return [resData, error];
}
