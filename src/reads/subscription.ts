import fetchAPI, { type ApiResponse } from "#fetch";
import { PricingPlan } from "@/types/pricing-plan";
import { Subscription, SubscriptionRestrictions } from "@/types/subscription";

export async function GetPublicPricingPlansAction(): Promise<[ApiResponse<PricingPlan[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/public/pricing-plans",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<PricingPlan[]>) : null;
  return [resData, error];
}

export async function GetMySubscriptionsAction(): Promise<[ApiResponse<Subscription[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/subscriptions/mine",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Subscription[]>) : null;
  return [resData, error];
}

export async function GetMyRestrictionsAction(): Promise<[ApiResponse<SubscriptionRestrictions> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/subscriptions/mine/restrictions",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<SubscriptionRestrictions>) : null;
  return [resData, error];
}

export async function GetAllSubscriptionsAction(): Promise<[ApiResponse<Subscription[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/subscriptions",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Subscription[]>) : null;
  return [resData, error];
}
