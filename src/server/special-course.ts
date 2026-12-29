"use server";

import { cookies } from "next/headers";
import fetchAPI, { type ApiResponse } from "@/lib/fetch";

// Mirrors just the fields the public registration page actually needs -
// see stcbe's ICourse / Stc-SuperAdmin's types/course.ts for the full shape.
export interface PublicSpecialCourse {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  category: string;
  price: number;
  currency: string;
  // The course's own price for particular countries; anyone else pays `price`. See lib/course-price.ts.
  countryPrices?: { country: string; currency: string; amount: number }[];
  tutor?: { firstName: string; lastName: string };
}

export async function RegisterForSpecialCourseAction(
  token: string,
  data: { firstName: string; lastName: string; email: string; password: string; phone?: string; dateOfBirth?: string; childFullName?: string; childDateOfBirth?: string; countryOfResidence?: string; ref?: string }
): Promise<[ApiResponse<{ userId: string; requiresPayment?: boolean; signedIn?: boolean }> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/public/special-courses/${token}/register`,
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<{ userId: string; requiresPayment?: boolean; token?: string; sessionSeconds?: number }>) : null;
  if (!resData?.data) return [resData, error];

  // Signed in at once, so they pay on the same page. The session goes in the cookie only, never back to the page.
  const { token: session, sessionSeconds, ...created } = resData.data;
  if (session) {
    (await cookies()).set("token", session, { maxAge: sessionSeconds ?? 60 * 60 * 24, path: "/", httpOnly: true, secure: true, sameSite: "lax" });
  }
  return [{ ...resData, data: { ...created, signedIn: !!session } }, error];
}
