"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import {
  BatchTaxonomyOption,
  CreateTaxonomyOptionDto,
  ITaxonomyOption,
  TaxonomyOptionKind,
  UpdateTaxonomyOptionDto,
} from "@/types/service-catalog";

export async function CreateTaxonomyOptionAction(
  data: CreateTaxonomyOptionDto
): Promise<[ApiResponse<ITaxonomyOption> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/admin/taxonomy-options",
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ITaxonomyOption>) : null;
  return [resData, error];
}

export async function BatchUploadTaxonomyOptionsAction(
  kind: TaxonomyOptionKind,
  options: BatchTaxonomyOption[]
): Promise<[ApiResponse<ITaxonomyOption[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/admin/taxonomy-options/batch-upload",
    request: {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, options }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ITaxonomyOption[]>) : null;
  return [resData, error];
}

export async function UpdateTaxonomyOptionAction(
  id: string,
  data: UpdateTaxonomyOptionDto
): Promise<[ApiResponse<ITaxonomyOption> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/admin/taxonomy-options/${id}`,
    request: { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ITaxonomyOption>) : null;
  return [resData, error];
}

export async function DeleteTaxonomyOptionAction(id: string): Promise<[ApiResponse<null> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/admin/taxonomy-options/${id}`,
    request: { method: "DELETE", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<null>) : null;
  return [resData, error];
}
