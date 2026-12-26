"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { CreateClassGroupDto, IClassGroup, UpdateClassGroupDto } from "@/types/service-catalog";

export async function CreateClassGroupAction(
  data: CreateClassGroupDto
): Promise<[ApiResponse<IClassGroup> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/admin/class-groups",
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<IClassGroup>) : null;
  return [resData, error];
}

export async function UpdateClassGroupAction(
  id: string,
  data: UpdateClassGroupDto
): Promise<[ApiResponse<IClassGroup> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/admin/class-groups/${id}`,
    request: { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<IClassGroup>) : null;
  return [resData, error];
}

export async function DeleteClassGroupAction(id: string): Promise<[ApiResponse<null> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/admin/class-groups/${id}`,
    request: { method: "DELETE", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<null>) : null;
  return [resData, error];
}
