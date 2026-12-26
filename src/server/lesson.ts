"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { Lesson, RescheduleNoticeSettings, RescheduleRequest, RescheduleSurchargeSettings, RescheduleSurchargeType, ScheduleChangeResult } from "@/types/lesson";

export async function CreateLessonAction(data: {
  course: string;
  title: string;
  description?: string;
  order: number;
  scheduledDate: string;
  durationMinutes: number;
  resourceUrls?: string[];
  recordingUrl?: string;
  meetingUrl?: string;
}): Promise<[ApiResponse<Lesson> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/lessons",
    request: {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Lesson>) : null;
  return [resData, error];
}

export async function UpdateLessonAction(
  id: string,
  data: Partial<{
    title: string;
    description: string;
    order: number;
    scheduledDate: string;
    durationMinutes: number;
    resourceUrls: string[];
    recordingUrl: string;
    meetingUrl: string;
  }>
): Promise<[ApiResponse<Lesson> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/${id}`,
    request: {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Lesson>) : null;
  return [resData, error];
}

export async function RescheduleLessonAction(
  id: string,
  scheduledDate: string,
  reason: string,
  student?: string
): Promise<[ApiResponse<ScheduleChangeResult> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/${id}/reschedule`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scheduledDate, reason, student }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ScheduleChangeResult>) : null;
  return [resData, error];
}

export async function ClockInLessonAction(id: string): Promise<[ApiResponse<Lesson> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/${id}/clock-in`,
    request: { method: "PATCH", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Lesson>) : null;
  return [resData, error];
}

// The end-of-session report fields an admin has configured (label, required, active) - see stcbe's clock-out form.
export interface ClockOutField {
  key: string;
  label: string;
  required: boolean;
  isActive: boolean;
  // How the answer is given: a 1..max rating, one of `options`, or free text when absent.
  kind?: "rating" | "choice";
  max?: number;
  options?: string[];
}

// A finished class whose post-lesson report is still missing (GET /lessons/mine/reports-due).
export interface ReportDueLesson {
  id: string;
  title: string;
  status: string;
  scheduledDate: string;
  // Absent when the tutor never clocked in - such a class is reported without a clock-out.
  actualStartTime?: string;
  // Older than the one-week window: reminders have stopped, but it can still be filed (pay stays held until an admin reviews it).
  overdue?: boolean;
  course?: { id?: string; title: string };
}

// What earlier tutors of the same subject wrote about each child in this course (never other subjects).
export interface StudentReportHistory {
  studentId: string;
  studentName: string;
  reports: {
    lessonId: string;
    scheduledDate: string;
    courseTitle: string;
    tutorName: string;
    fromThisCourse: boolean;
    report: { key: string; label: string; value: string }[];
  }[];
}

// Files the report for a class that has already closed.
export async function SubmitLateReportAction(id: string, report: Record<string, string>): Promise<[ApiResponse<Lesson> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/${id}/session-report`,
    request: { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(report) },
  });
  return [res ? ((await res.json()) as ApiResponse<Lesson>) : null, error];
}

// `report` holds the answers keyed by field key; the backend rejects the clock-out if a required one is missing.
export async function ClockOutLessonAction(
  id: string,
  report: Record<string, string> = {}
): Promise<[ApiResponse<Lesson> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/${id}/clock-out`,
    request: { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(report) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Lesson>) : null;
  return [resData, error];
}

export async function AddLessonCommentAction(
  id: string,
  tutorComments: string
): Promise<[ApiResponse<Lesson> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/${id}/comment`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tutorComments }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Lesson>) : null;
  return [resData, error];
}

export async function ApproveRescheduleAction(
  id: string,
  meetingUrl?: string
): Promise<[ApiResponse<RescheduleRequest> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/reschedule-requests/${id}/approve`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(meetingUrl ? { meetingUrl } : {}),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<RescheduleRequest>) : null;
  return [resData, error];
}

export async function RejectRescheduleAction(
  id: string,
  reason?: string
): Promise<[ApiResponse<RescheduleRequest> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/reschedule-requests/${id}/reject`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<RescheduleRequest>) : null;
  return [resData, error];
}

export async function ForwardRescheduleToParentAction(
  id: string
): Promise<[ApiResponse<RescheduleRequest> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/reschedule-requests/${id}/forward-to-parent`,
    request: { method: "PATCH", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<RescheduleRequest>) : null;
  return [resData, error];
}

export async function ConfirmTutorRescheduleAction(
  id: string,
  accept: boolean,
  reason?: string
): Promise<[ApiResponse<RescheduleRequest> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/reschedule-requests/${id}/confirm`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accept, reason }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<RescheduleRequest>) : null;
  return [resData, error];
}

export async function CancelLessonAction(
  id: string,
  reason: string,
  student?: string
): Promise<[ApiResponse<ScheduleChangeResult> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/${id}/cancel`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason, student }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ScheduleChangeResult>) : null;
  return [resData, error];
}

// SUPER_ADMIN/ALMIGHTY_ADMIN always allowed; a lesser admin needs MANAGE_SCHEDULES.
export async function UpdateRescheduleNoticeSettingsAction(data: {
  studentNoticeHours: number;
  parentNoticeHours: number;
  tutorNoticeHours: number;
}): Promise<[ApiResponse<RescheduleNoticeSettings> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/lessons/admin/reschedule-notice-settings",
    request: { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<RescheduleNoticeSettings>) : null;
  return [resData, error];
}

// SUPER_ADMIN/ALMIGHTY_ADMIN always allowed; a lesser admin needs MANAGE_PRICING.
export async function UpdateRescheduleSurchargeSettingsAction(data: {
  type: RescheduleSurchargeType;
  flatAmount: number;
  percentage: number;
  currency: string;
}): Promise<[ApiResponse<RescheduleSurchargeSettings> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/lessons/admin/reschedule-surcharge-settings",
    request: { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<RescheduleSurchargeSettings>) : null;
  return [resData, error];
}

// Admin (reviewing before forward-to-parent) or SUPER_ADMIN/ALMIGHTY_ADMIN
// (any time while still PENDING) adjusts the auto-computed surcharge on one
// late tutor reschedule request.
export async function OverrideRescheduleSurchargeAction(
  id: string,
  amount: number,
  type?: RescheduleSurchargeType
): Promise<[ApiResponse<RescheduleRequest> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/lessons/reschedule-requests/${id}/surcharge`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount, type }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<RescheduleRequest>) : null;
  return [resData, error];
}
