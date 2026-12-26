"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { GrantTutorMessagingPermissionDto, ITutorMessagingPermission } from "@/types/tutor-messaging-permission";

export async function GrantTutorMessagingPermissionAction(
  data: GrantTutorMessagingPermissionDto
): Promise<[ApiResponse<ITutorMessagingPermission> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/admin/tutor-messaging-permissions",
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ITutorMessagingPermission>) : null;
  return [resData, error];
}

export async function RevokeTutorMessagingPermissionAction(
  id: string
): Promise<[ApiResponse<ITutorMessagingPermission> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/admin/tutor-messaging-permissions/${id}`,
    request: { method: "DELETE", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ITutorMessagingPermission>) : null;
  return [resData, error];
}
