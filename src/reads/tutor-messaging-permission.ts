import fetchAPI, { type ApiResponse } from "#fetch";
import { ITutorMessagingPermission } from "@/types/tutor-messaging-permission";

// Gated on AdminPermission.MANAGE_MESSAGING_PERMISSIONS (HOD not eligible -
// this is an ADMIN_ROLES/SUPER_ADMIN/ALMIGHTY_ADMIN-only capability) - see
// stcbe's tutor-messaging-permission.routes.ts.
export async function GetTutorMessagingPermissionsAction(): Promise<
  [ApiResponse<ITutorMessagingPermission[]> | null, string | null]
> {
  const [res, error] = await fetchAPI({
    url: "/admin/tutor-messaging-permissions",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ITutorMessagingPermission[]>) : null;
  return [resData, error];
}
