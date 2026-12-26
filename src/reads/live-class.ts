import { type ApiResponse } from "#fetch";
import type { BreakoutStatus, ChildConsent, ClassLog, RecordingListItem, RecordingReadiness, WaitingRoomEntry } from "@/types/live-class";
import { read } from "@/lib/read";

type Result<T> = Promise<[ApiResponse<T> | null, string | null]>;

export async function GetRecordingReadinessAction(lessonId: string): Result<RecordingReadiness> {
  return read(`/live-classes/${lessonId}/recording/readiness`);
}

export async function GetRecordingPlaybackAction(lessonId: string): Result<{ url: string; expiresInSeconds: number }> {
  return read(`/live-classes/${lessonId}/recording/playback`);
}

// null data (not an error) means there's no caption track yet - pending,
// failed, or captioning isn't configured at all. The player just shows no CC
// button in that case.
export async function GetRecordingCaptionsAction(lessonId: string): Result<{ url: string; expiresInSeconds: number } | null> {
  return read(`/live-classes/${lessonId}/recording/captions`);
}

export async function GetMyRecordingConsentsAction(): Result<ChildConsent[]> {
  return read("/live-classes/consent/mine");
}

// Who's currently waiting to be let into this class - the tutor's own view.
export async function GetWaitingRoomAction(lessonId: string): Result<WaitingRoomEntry[]> {
  return read(`/live-classes/${lessonId}/waiting-room`);
}

export async function GetBreakoutStatusAction(lessonId: string): Result<BreakoutStatus> {
  return read(`/live-classes/${lessonId}/breakout`);
}

export async function GetClassLogAction(lessonId: string): Result<ClassLog> {
  return read(`/live-classes/${lessonId}/log`);
}

export async function ListRecordingsAction(): Result<RecordingListItem[]> {
  return read("/live-classes/recordings");
}
