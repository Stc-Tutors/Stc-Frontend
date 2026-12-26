import fetchAPI, { type ApiResponse } from "#fetch";
import { Payment, SpendingSummary } from "@/types/payment";

// Admin (needs View Payments): one account's payment history, e.g. the parent who pays for a student.
export async function GetPaymentsByUserAction(userId: string): Promise<[ApiResponse<Payment[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/payments/admin/by-user/${encodeURIComponent(userId)}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<Payment[]>) : null;
  return [resData, error];
}

export async function GetPaymentsAction(): Promise<[ApiResponse<Payment[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/payments",
    request: {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  });

const resData = res ? ((await res.json()) as ApiResponse<Payment[]>) : null;
return [resData, error];
}

export async function GetMySpendingSummaryAction(): Promise<[ApiResponse<SpendingSummary> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/payments/mine/summary",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<SpendingSummary>) : null;
  return [resData, error];
}
