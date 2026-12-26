import fetchAPI, { type ApiResponse } from "#fetch";
import type { UnmarkedClass } from "@/server/attendance-review";

// Finished classes that still have no attendance for some of their students.
export async function ListUnmarkedAttendanceAction(): Promise<[ApiResponse<UnmarkedClass[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/attendance/unmarked",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<UnmarkedClass[]>) : null;
  return [resData, error];
}
