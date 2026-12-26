"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { Subscription } from "@/types/subscription";
import { PaymentRequest } from "@/types/payment";

export async function SubscribeAction(
  planId: string
): Promise<[ApiResponse<PaymentRequest> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/subscriptions",
    request: {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<PaymentRequest>) : null;
  return [resData, error];
}

export async function PauseSubscriptionAction(
  id: string,
  reason: string
): Promise<[ApiResponse<Subscription> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/subscriptions/${id}/pause`,
    request: { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason }) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Subscription>) : null;
  return [resData, error];
}

export async function ResumeSubscriptionAction(
  id: string
): Promise<[ApiResponse<Subscription> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/subscriptions/${id}/resume`,
    request: { method: "PATCH", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Subscription>) : null;
  return [resData, error];
}
