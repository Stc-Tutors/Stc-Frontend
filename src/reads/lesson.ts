import fetchAPI, { type ApiResponse } from "#fetch";
import { Lesson, RescheduleNoticeSettings, RescheduleRequest, RescheduleSurchargeSettings, TutorHoursReport, TutorPerformanceWeek, TutorSessionStats } from "@/types/lesson";
import type { ClockOutField, ReportDueLesson, StudentReportHistory } from "@/server/lesson";

export async function GetCourseLessonsAction(courseId: string): Promise<[ApiResponse<Lesson[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/course/${courseId}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Lesson[]>) : null;
  return [resData, error];
}

export async function GetLessonAction(id: string): Promise<[ApiResponse<Lesson> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/${id}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Lesson>) : null;
  return [resData, error];
}

export async function GetReportsDueAction(): Promise<[ApiResponse<ReportDueLesson[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/lessons/mine/reports-due",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  return [res ? ((await res.json()) as ApiResponse<ReportDueLesson[]>) : null, error];
}

export async function GetStudentReportHistoryAction(courseId: string): Promise<[ApiResponse<StudentReportHistory[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/course/${courseId}/student-reports`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  return [res ? ((await res.json()) as ApiResponse<StudentReportHistory[]>) : null, error];
}

export async function GetClockOutFormFieldsAction(): Promise<[ApiResponse<ClockOutField[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/lessons/clock-out-form-fields",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ClockOutField[]>) : null;
  return [resData, error];
}

export async function GetLessonsAdminAction(
  filters?: { tutor?: string; student?: string; course?: string; status?: string; from?: string; to?: string }
): Promise<[ApiResponse<Lesson[]> | null, string | null]> {
  const query = new URLSearchParams(
    Object.entries(filters ?? {}).filter(([, v]) => !!v) as [string, string][]
  ).toString();

  const [res, error] = await fetchAPI({
    url: `/lessons${query ? `?${query}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Lesson[]>) : null;
  return [resData, error];
}

export async function ListRescheduleRequestsAction(
  status?: string
): Promise<[ApiResponse<RescheduleRequest[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/reschedule-requests${status ? `?status=${status}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<RescheduleRequest[]>) : null;
  return [resData, error];
}

export async function GetMyPendingRescheduleConfirmationsAction(): Promise<
  [ApiResponse<RescheduleRequest[]> | null, string | null]
> {
  const [res, error] = await fetchAPI({
    url: `/lessons/reschedule-requests/mine`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<RescheduleRequest[]>) : null;
  return [resData, error];
}

export async function GetMyTutorHoursAction(): Promise<[ApiResponse<TutorHoursReport> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/lessons/mine/hours",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorHoursReport>) : null;
  return [resData, error];
}

export async function GetMySessionStatsAction(): Promise<[ApiResponse<TutorSessionStats> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/lessons/mine/session-stats",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorSessionStats>) : null;
  return [resData, error];
}

export async function GetMyPerformanceAction(
  weeks?: number
): Promise<[ApiResponse<TutorPerformanceWeek[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/mine/performance${weeks ? `?weeks=${weeks}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorPerformanceWeek[]>) : null;
  return [resData, error];
}

// Read broadly (tutor/parent/student/admin) so the exact late-reschedule fee
// shows before someone submits one.
export async function GetRescheduleSurchargeSettingsAction(): Promise<
  [ApiResponse<RescheduleSurchargeSettings> | null, string | null]
> {
  const [res, error] = await fetchAPI({
    url: "/lessons/reschedule-surcharge-settings",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<RescheduleSurchargeSettings>) : null;
  return [resData, error];
}

// Read broadly so a tutor/parent/student's own scheduling UI shows the exact
// notice window their role needs to give before a cancel/reschedule is
// hard-blocked into the admin queue.
export async function GetRescheduleNoticeSettingsAction(): Promise<
  [ApiResponse<RescheduleNoticeSettings> | null, string | null]
> {
  const [res, error] = await fetchAPI({
    url: "/lessons/reschedule-notice-settings",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<RescheduleNoticeSettings>) : null;
  return [resData, error];
}

// An HOD's read-only schedule of the tutors in their scope (GET /lessons/hod-schedule - the server returns only that scope).
export async function GetHodScheduleAction(params?: { tutor?: string; status?: string; from?: string; to?: string }): Promise<[ApiResponse<Lesson[]> | null, string | null]> {
  const query = new URLSearchParams(Object.entries(params ?? {}).filter(([, v]) => !!v).map(([k, v]) => [k, String(v)])).toString();
  const [res, error] = await fetchAPI({
    url: `/lessons/hod-schedule${query ? `?${query}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<Lesson[]>) : null;
  return [resData, error];
}
