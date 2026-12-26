"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { GetMyWalletBalancesAction, GetMyWalletTransactionsAction } from "@/reads/wallet";
import { WalletBalance, WalletTopUpResponse, WalletTransaction } from "@/types/wallet";

export interface WalletOverview {
  balances: WalletBalance[];
  transactions: WalletTransaction[];
}

// Balances + history in ONE Server Action (fetched in parallel here) - the page
// used to await two actions back to back, and the client only dispatches one
// at a time anyway. If either half fails the whole thing errors, so a transient
// failure never replaces good cached data with an empty wallet.
export async function GetMyWalletOverviewAction(): Promise<[ApiResponse<WalletOverview> | null, string | null]> {
  const [[balancesRes, balancesError], [transactionsRes, transactionsError]] = await Promise.all([
    GetMyWalletBalancesAction(),
    GetMyWalletTransactionsAction(),
  ]);
  const error = balancesError ?? transactionsError;
  if (error) return [null, error];
  return [
    {
      success: true,
      message: "Wallet fetched successfully",
      data: { balances: balancesRes?.data ?? [], transactions: transactionsRes?.data ?? [] },
    },
    null,
  ];
}

export async function TopUpWalletAction(
  amount: number,
  currency = "NGN"
): Promise<[ApiResponse<WalletTopUpResponse> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/wallet/topup",
    request: {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount, currency }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<WalletTopUpResponse>) : null;
  return [resData, error];
}
