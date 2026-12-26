import fetchAPI, { type ApiResponse } from "#fetch";
import { StudentPenaltyCharge, TutorNoShowReport } from "@/types/penalty";

export async function GetMyTutorNoShowReportsAction(): Promise<
  [ApiResponse<TutorNoShowReport[]> | null, string | null]
> {
  const [res, error] = await fetchAPI({
    url: "/penalty/mine/reports",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<TutorNoShowReport[]>) : null;
  return [resData, error];
}

export async function GetMyPenaltyChargesAction(): Promise<[ApiResponse<StudentPenaltyCharge[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/penalty/mine/charges",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<StudentPenaltyCharge[]>) : null;
  return [resData, error];
}
