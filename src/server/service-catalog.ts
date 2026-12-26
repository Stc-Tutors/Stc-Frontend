"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { CreateServiceDto, IService, UpdateServiceDto } from "@/types/service-catalog";

export async function CreateServiceAction(
  data: CreateServiceDto
): Promise<[ApiResponse<IService> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/admin/services",
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<IService>) : null;
  return [resData, error];
}

export async function UpdateServiceAction(
  id: string,
  data: UpdateServiceDto
): Promise<[ApiResponse<IService> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/admin/services/${id}`,
    request: { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<IService>) : null;
  return [resData, error];
}

export async function DeleteServiceAction(id: string): Promise<[ApiResponse<null> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/admin/services/${id}`,
    request: { method: "DELETE", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<null>) : null;
  return [resData, error];
}

// Accepts either { services: [...] } or a bare array - forwarded verbatim,
// the backend normalizes both the DTO shape and the raw snake_case source
// JSON shape (service_id/service_name/architectural_path/flow_requirements,
// no slug) server-side.
export async function BatchUploadServicesAction(
  payload: unknown
): Promise<[ApiResponse<IService[]> | null, string | null]> {
  const body = Array.isArray(payload) ? { services: payload } : payload;
  const [res, error] = await fetchAPI({
    url: "/admin/services/batch-upload",
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<IService[]>) : null;
  return [resData, error];
}
