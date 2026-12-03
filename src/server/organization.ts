"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import type {
  MyOrganization,
  OrgChangeRequest,
  OrganizationKind,
  OrgLandingContent,
  OrgLearner,
  OrgModuleKey,
  OrgModuleMenu,
  OrgStatement,
  PublicOrgPage,
  ShareBreakdown,
} from "@/types/organization";

type Result<T> = Promise<[ApiResponse<T> | null, string | null]>;

async function call<T>(url: string, method: "GET" | "POST" | "PUT" | "PATCH" = "GET", body?: unknown): Result<T> {
  const [res, error] = await fetchAPI({
    url,
    request: { method, headers: { "Content-Type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) },
  });
  if (!res) return [null, error];
  try {
    return [(await res.json()) as ApiResponse<T>, null];
  } catch {
    return [null, "Could not read the server response"];
  }
}

// ---- public ----

export async function GetPublicOrgPageAction(slug: string): Result<PublicOrgPage> {
  return call<PublicOrgPage>(`/organizations/public/${encodeURIComponent(slug)}`);
}

export async function GetOrgModuleMenuAction(): Result<OrgModuleMenu> {
  return call<OrgModuleMenu>("/organizations/module-menu");
}

export async function CheckOrgSlugAction(slug: string): Result<{ slug: string; available: boolean; problem: string | null }> {
  return call(`/organizations/check-slug?slug=${encodeURIComponent(slug)}`);
}

export async function RegisterOrganizationAction(data: {
  kind: OrganizationKind;
  name: string;
  slug: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  country?: string;
  description?: string;
}): Result<{ organizationId: string }> {
  return call("/organizations/register", "POST", data);
}

// ---- the owner's dashboard ----

export async function GetMyOrganizationAction(): Result<MyOrganization> {
  return call<MyOrganization>("/organizations/me");
}

export async function PreviewOrgShareAction(modules: OrgModuleKey[]): Result<ShareBreakdown> {
  return call<ShareBreakdown>("/organizations/me/share-preview", "POST", { modules });
}

export async function SubmitOrgContentAction(content: OrgLandingContent): Result<OrgChangeRequest> {
  return call<OrgChangeRequest>("/organizations/me/content", "PUT", { content });
}

export async function SubmitOrgModulesAction(modules: OrgModuleKey[]): Result<OrgChangeRequest> {
  return call<OrgChangeRequest>("/organizations/me/modules", "PUT", { modules });
}

export async function WithdrawOrgChangeAction(id: string): Result<OrgChangeRequest> {
  return call<OrgChangeRequest>(`/organizations/me/changes/${id}/withdraw`, "PATCH");
}

export async function GetOrgLearnersAction(): Result<{ fullInfo: boolean; learners: OrgLearner[] }> {
  return call("/organizations/me/learners");
}

export async function GetOrgStatementAction(month?: string): Result<OrgStatement> {
  return call<OrgStatement>(`/organizations/me/statement${month ? `?month=${encodeURIComponent(month)}` : ""}`);
}
