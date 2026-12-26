import { type ApiResponse } from "#fetch";
import { PartnerContract, PartnerEarningsStatement, PartnerKpiReport, PartnerProposal, PartnerRevenueReport } from "@/types/partner";
import { read } from "@/lib/read";

const monthQuery = (month?: string) => (month ? `?month=${encodeURIComponent(month)}` : "");

// The signed-in partner's own contract (null when they have none).
export async function GetMyPartnerContractAction(): Promise<[ApiResponse<PartnerContract | null> | null, string | null]> {
  return read<PartnerContract | null>("/partner/me");
}

export async function GetPartnerKpisAction(month?: string): Promise<[ApiResponse<PartnerKpiReport> | null, string | null]> {
  return read<PartnerKpiReport>(`/partner/kpis${monthQuery(month)}`);
}

export async function GetPartnerRevenueAction(month?: string): Promise<[ApiResponse<PartnerRevenueReport> | null, string | null]> {
  return read<PartnerRevenueReport>(`/partner/revenue${monthQuery(month)}`);
}

export async function GetPartnerEarningsAction(month?: string): Promise<[ApiResponse<PartnerEarningsStatement> | null, string | null]> {
  return read<PartnerEarningsStatement>(`/partner/earnings${monthQuery(month)}`);
}

export async function GetMyPartnerProposalsAction(): Promise<[ApiResponse<PartnerProposal[]> | null, string | null]> {
  return read<PartnerProposal[]>("/partner/proposals");
}
