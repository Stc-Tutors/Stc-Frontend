import fetchAPI, { type ApiResponse } from "#fetch";
import { CustomFormStage, ICustomFormField } from "@/types/service-catalog";

// Task 6 - dynamic per-stage/per-service signup questions rendered by
// DynamicQuestionField. Public/unauthenticated, active-only on the backend.
// `serviceType` (IService.slug) is optional and narrows to that service's
// fields plus service-agnostic ones.
export async function GetCustomFormFieldsAction(
  stage: CustomFormStage,
  serviceType?: string
): Promise<[ApiResponse<ICustomFormField[]> | null, string | null]> {
  const params = new URLSearchParams({ stage });
  if (serviceType) params.set("serviceType", serviceType);

  const [res, error] = await fetchAPI({
    url: `/public/custom-form-fields?${params.toString()}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ICustomFormField[]>) : null;
  return [resData, error];
}

// Everything below is ADMIN (MANAGE_TAXONOMY permission)/SUPER_ADMIN only -
// powers lms-home/admin/custom-form-fields. Omit serviceType to get every
// field across all services and stages (used by the admin builder); pass it
// to scope to one service's fields plus the service-agnostic ones.
export async function GetAdminCustomFormFieldsAction(
  serviceType?: string
): Promise<[ApiResponse<ICustomFormField[]> | null, string | null]> {
  const qs = serviceType ? `?serviceType=${encodeURIComponent(serviceType)}` : "";
  const [res, error] = await fetchAPI({
    url: `/admin/custom-form-fields${qs}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ICustomFormField[]>) : null;
  return [resData, error];
}
