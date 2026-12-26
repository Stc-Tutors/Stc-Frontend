"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { PaymentRequest } from "@/types/payment";

// Starts a Paystack charge for a paid video course - same
// resumeTransaction(access_code) popup pattern as InitiateResourceUnlockAction.
export async function InitiateVideoCourseUnlockAction(
  id: string
): Promise<[ApiResponse<PaymentRequest> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/video-courses/${id}/unlock`,
    request: { method: "POST", headers: { "Content-Type": "application/json" } },
  });
  const resData = res ? ((await res.json()) as ApiResponse<PaymentRequest>) : null;
  return [resData, error];
}
