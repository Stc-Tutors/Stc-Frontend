import fetchAPI, { type ApiResponse } from "#fetch";
import { Bank, PayoutRequest, PayoutSettings, TutorBalance, TutorPayoutProfile } from "@/types/payout";
import { TutorRate } from "@/types/tutor-rate";

export async function GetMyPayoutProfileAction(): Promise<[ApiResponse<TutorPayoutProfile> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/payouts/profile",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorPayoutProfile>) : null;
  return [resData, error];
}

export async function ListMyRatesAction(): Promise<[ApiResponse<TutorRate[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/payouts/rates/mine",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorRate[]>) : null;
  return [resData, error];
}

export async function GetMyEarningsTimeSeriesAction(
  months?: number
): Promise<[ApiResponse<{ month: string; total: number }[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/payouts/mine/earnings${months ? `?months=${months}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<{ month: string; total: number }[]>) : null;
  return [resData, error];
}

export async function GetMyPayoutRequestsAction(): Promise<[ApiResponse<PayoutRequest[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/payouts/mine",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<PayoutRequest[]>) : null;
  return [resData, error];
}

export async function GetMyBalanceAction(): Promise<[ApiResponse<TutorBalance> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/payouts/balance",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorBalance>) : null;
  return [resData, error];
}

export async function ListPayoutBanksAction(): Promise<[ApiResponse<Bank[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/payouts/banks",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Bank[]>) : null;
  return [resData, error];
}

export async function GetPayoutCycleAction(): Promise<[ApiResponse<PayoutSettings> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/payouts/settings",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<PayoutSettings>) : null;
  return [resData, error];
}

export async function ListAllPayoutRequestsAction(
  status?: string
): Promise<[ApiResponse<PayoutRequest[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/payouts/admin${status ? `?status=${status}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<PayoutRequest[]>) : null;
  return [resData, error];
}
