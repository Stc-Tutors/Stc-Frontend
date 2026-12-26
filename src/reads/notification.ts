import fetchAPI, { type ApiResponse } from "#fetch";
import { Notification } from "@/types/notification";

export async function GetNotificationsAction(
  unreadOnly?: boolean
): Promise<[ApiResponse<Notification[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/notifications${unreadOnly ? "?unreadOnly=true" : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Notification[]>) : null;
  return [resData, error];
}
