"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";

export interface AgentStats {
  name: string;
  code?: string;
  status: "ACTIVE" | "SUSPENDED" | "UPGRADED";
  commission: { type: "PERCENT" | "FIXED"; percent?: number; fixedAmount?: number; currency?: string };
  upgraded: boolean;
  // Services/courses the agent is tied to, each with the rate that applies; onlyTargets = nothing else earns.
  targets: { kind: "SERVICE" | "COURSE" | "VIDEO_COURSE"; label: string; commission: AgentStats["commission"] }[];
  onlyTargets: boolean;
  shareLinks: { label: string; url: string }[];
  totals: { currency: string; owed: number; paid: number }[];
  signupCount: number;
  payingCount: number;
  signups: {
    name: string;
    joinedAt: string;
    earned?: { amount: number; currency: string; status: "OWED" | "PAID" | "MOVED_TO_ACCOUNT"; paidAt?: string; at: string; for?: string };
  }[];
}

// Public "Become an STC Agent" form (stcbe api/agent).
export async function ApplyAgentAction(data: {
  name: string;
  email: string;
  phone?: string;
  country?: string;
  requestedCode?: string;
  message: string;
  privacyConsent: boolean;
}): Promise<[ApiResponse<unknown> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/agents/apply",
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });
  const resData = res ? ((await res.json()) as ApiResponse<unknown>) : null;
  return [resData, error];
}

// The agent's private page: the token in the link is the only key.
export async function GetAgentStatsAction(token: string): Promise<[ApiResponse<AgentStats> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/agents/stats/${encodeURIComponent(token)}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" }, cache: "no-store" },
  });
  const resData = res ? ((await res.json()) as ApiResponse<AgentStats>) : null;
  return [resData, error];
}
