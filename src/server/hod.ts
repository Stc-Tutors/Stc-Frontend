"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { Announcement } from "@/types/announcement";

export interface HodScopeOverview {
  // Unset for a Country Partner's scope (every service in its countries).
  service?: string;
  countries?: string[];
  taxonomyNodeIds?: string[];
  courseIds?: string[];
  totalCourses: number;
  coursesByStatus: Record<string, number>;
  tutorCount: number;
  totalEnrollments: number;
}

// One message pushed to every Tutor/Admin within the caller's own HOD scope
// - see stcbe's HodService.broadcast. Recipients are resolved server-side
// (the same tutors GetScopedTutorsAction shows, plus whichever admins
// actually manage them) - nothing to pick here beyond what to say.
export async function BroadcastHodMessageAction(data: {
  title: string;
  body: string;
  link?: string;
}): Promise<[ApiResponse<Announcement> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/hod/broadcast",
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Announcement>) : null;
  return [resData, error];
}
