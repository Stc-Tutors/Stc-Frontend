import fetchAPI, { type ApiResponse } from "#fetch";
import type { AgentStats } from "@/server/agent";

// The agent's private page: the token in the link is the only key.
export async function GetAgentStatsAction(token: string): Promise<[ApiResponse<AgentStats> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/agents/stats/${encodeURIComponent(token)}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" }, cache: "no-store" },
  });
  const resData = res ? ((await res.json()) as ApiResponse<AgentStats>) : null;
  return [resData, error];
}
