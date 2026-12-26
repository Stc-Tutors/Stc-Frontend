"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { PartnerProposal, PartnerProposalType } from "@/types/partner";

export async function CreatePartnerProposalAction(data: {
  type: PartnerProposalType;
  title: string;
  details: string;
  service?: string;
  country?: string;
  payload?: Record<string, unknown>;
}): Promise<[ApiResponse<PartnerProposal> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/partner/proposals",
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });
  return [res ? ((await res.json()) as ApiResponse<PartnerProposal>) : null, error];
}

export async function WithdrawPartnerProposalAction(id: string): Promise<[ApiResponse<PartnerProposal> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/partner/proposals/${id}/withdraw`,
    request: { method: "PATCH", headers: { "Content-Type": "application/json" } },
  });
  return [res ? ((await res.json()) as ApiResponse<PartnerProposal>) : null, error];
}
