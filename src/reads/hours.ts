import { type ApiResponse } from "#fetch";
import type { HoursAccountSummary, TutorSessionsReport } from "@/types/live-class";
import { read } from "@/lib/read";

type Result<T> = Promise<[ApiResponse<T> | null, string | null]>;

// A family's hours: bought, used, pending review, remaining - per child, per course.
export async function GetMyHoursAction(): Result<HoursAccountSummary[]> {
  return read("/hours/mine");
}

export async function GetStudentHoursAction(studentId: string): Result<HoursAccountSummary[]> {
  return read(`/hours/student/${studentId}`);
}

export async function GetMyTutorSessionsAction(): Result<TutorSessionsReport> {
  return read("/hours/tutor/mine");
}
