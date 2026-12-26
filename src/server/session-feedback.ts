"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { SessionFeedback } from "@/types/session-feedback";

export async function SubmitSessionFeedbackAction(data: {
  lessonId: string;
  studentId: string;
  rating: number;
  comment?: string;
  tags?: string[];
}): Promise<[ApiResponse<SessionFeedback> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/session-feedback",
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });
  const resData = res ? ((await res.json()) as ApiResponse<SessionFeedback>) : null;
  return [resData, error];
}

export async function SetFeedbackHiddenAction(
  feedbackId: string,
  hidden: boolean
): Promise<[ApiResponse<SessionFeedback> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/session-feedback/${feedbackId}/hidden`,
    request: { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ hidden }) },
  });
  const resData = res ? ((await res.json()) as ApiResponse<SessionFeedback>) : null;
  return [resData, error];
}

export async function AddFeedbackNoteAction(
  feedbackId: string,
  note: string
): Promise<[ApiResponse<SessionFeedback> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/session-feedback/${feedbackId}/notes`,
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ note }) },
  });
  const resData = res ? ((await res.json()) as ApiResponse<SessionFeedback>) : null;
  return [resData, error];
}
