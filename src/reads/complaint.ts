import fetchAPI, { type ApiResponse } from "#fetch";
import { Complaint, ComplaintCategory, ComplaintStatus } from "@/types/complaint";

export async function GetMyComplaintsAction(): Promise<[ApiResponse<Complaint[]> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/complaints/mine",
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Complaint[]>) : null;
  return [resData, error];
}

export async function GetAllComplaintsAction(
  filters?: { status?: ComplaintStatus; category?: ComplaintCategory }
): Promise<[ApiResponse<Complaint[]> | null, string | null]> {
  const query = new URLSearchParams(
    Object.entries(filters ?? {}).filter(([, v]) => !!v) as [string, string][]
  ).toString();

  const [res, error] = await fetchAPI({
    url: `/complaints${query ? `?${query}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Complaint[]>) : null;
  return [resData, error];
}

export async function GetComplaintAction(id: string): Promise<[ApiResponse<Complaint> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/complaints/${id}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Complaint>) : null;
  return [resData, error];
}
