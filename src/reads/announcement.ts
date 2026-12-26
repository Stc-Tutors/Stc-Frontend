import fetchAPI, { type ApiResponse } from "#fetch";
import { Announcement } from "@/types/announcement";

export async function GetAnnouncementsAction(): Promise<[ApiResponse<Announcement[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/announcements",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Announcement[]>) : null;
  return [resData, error];
}
