import fetchAPI, { type ApiResponse } from "#fetch";
import { Coupon } from "@/types/coupon";

export async function ListCouponsAction(): Promise<[ApiResponse<Coupon[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/coupons/admin",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Coupon[]>) : null;
  return [resData, error];
}
