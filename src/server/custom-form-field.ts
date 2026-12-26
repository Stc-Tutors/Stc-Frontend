"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { CreateCustomFormFieldDto, ICustomFormField, UpdateCustomFormFieldDto } from "@/types/service-catalog";

export async function CreateCustomFormFieldAction(
  data: CreateCustomFormFieldDto
): Promise<[ApiResponse<ICustomFormField> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/admin/custom-form-fields",
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ICustomFormField>) : null;
  return [resData, error];
}

export async function UpdateCustomFormFieldAction(
  id: string,
  data: UpdateCustomFormFieldDto
): Promise<[ApiResponse<ICustomFormField> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/admin/custom-form-fields/${id}`,
    request: { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ICustomFormField>) : null;
  return [resData, error];
}

export async function DeleteCustomFormFieldAction(id: string): Promise<[ApiResponse<null> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/admin/custom-form-fields/${id}`,
    request: { method: "DELETE", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<null>) : null;
  return [resData, error];
}
