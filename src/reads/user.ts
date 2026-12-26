import fetchAPI, { type ApiResponse } from "#fetch";
import { User } from "@/types/user";
import { MyPermissions } from "@/types/admin-permission";

export async function GetMyPermissionsAction(): Promise<[ApiResponse<MyPermissions> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/users/me/permissions",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<MyPermissions>) : null;
  return [resData, error];
}

export async function GetUserAction(
): Promise<[ApiResponse<User> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/users/me",
    request: {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<User>) : null;

  return [resData, error];
}

export async function GetUserProfileAction(
  id: string
): Promise<[ApiResponse<User> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/users/${id}/profile`,
    request: {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<User>) : null;

  return [resData, error];
}
