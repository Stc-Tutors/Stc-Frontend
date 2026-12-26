"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { ReferralPayoutProfile, ReferralPayoutRequest, ReferralSettings } from "@/types/referral";

// For someone who already has an account (or is enrolling a course rather
// than signing up fresh) and wants to credit a referrer manually instead of
// via the silent ?ref= link - see stcbe's ReferralService.applyReferralCode.
// Settable only once per account.
export async function ApplyReferralCodeAction(code: string): Promise<[ApiResponse<null> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/referrals/apply-code",
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<null>) : null;
  return [resData, error];
}

// Parent/student only - moves available commission into their wallet, in the same currency.
export async function TransferReferralToWalletAction(
  currency: string
): Promise<[ApiResponse<{ amount: number; currency: string }> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/referrals/transfer-to-wallet",
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currency }) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<{ amount: number; currency: string }>) : null;
  return [resData, error];
}

export async function SetReferralBankDetailsAction(data: {
  bankName: string;
  bankCode: string;
  accountNumber: string;
}): Promise<[ApiResponse<ReferralPayoutProfile> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/referrals/profile/bank",
    request: {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ReferralPayoutProfile>) : null;
  return [resData, error];
}

export async function RequestReferralWithdrawalAction(): Promise<[ApiResponse<ReferralPayoutRequest> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/referrals/withdrawals",
    request: { method: "POST", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ReferralPayoutRequest>) : null;
  return [resData, error];
}

export async function ApproveReferralWithdrawalAction(
  id: string
): Promise<[ApiResponse<ReferralPayoutRequest> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/referrals/admin/withdrawals/${id}/approve`,
    request: { method: "PATCH", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ReferralPayoutRequest>) : null;
  return [resData, error];
}

export async function RejectReferralWithdrawalAction(
  id: string,
  reason: string
): Promise<[ApiResponse<ReferralPayoutRequest> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/referrals/admin/withdrawals/${id}/reject`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ReferralPayoutRequest>) : null;
  return [resData, error];
}

export async function UpdateReferralSettingsAction(
  percentage: number
): Promise<[ApiResponse<ReferralSettings> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/referrals/admin/settings",
    request: {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ percentage }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<ReferralSettings>) : null;
  return [resData, error];
}
