"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import type { Certificate, CertificateCheck, IssuableCertificateRow } from "@/types/certificate";

type Result<T> = Promise<[ApiResponse<T> | null, string | null]>;

async function call<T>(url: string, method: "GET" | "POST" | "PATCH" = "GET", body?: unknown): Result<T> {
  const [res, error] = await fetchAPI({
    url,
    request: { method, headers: { "Content-Type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) },
  });
  if (!res) return [null, error];
  try {
    return [(await res.json()) as ApiResponse<T>, null];
  } catch {
    return [null, "Could not read the server response"];
  }
}

export async function GetMyCertificatesAction(): Result<Certificate[]> {
  return call<Certificate[]>("/certificates/mine");
}

export async function GetIssuableCertificatesAction(): Result<IssuableCertificateRow[]> {
  return call<IssuableCertificateRow[]>("/certificates/issuable");
}

export async function IssueCertificateAction(courseEnrollmentId: string, completedOn?: string): Result<Certificate> {
  return call<Certificate>("/certificates", "POST", { courseEnrollmentId, ...(completedOn ? { completedOn } : {}) });
}

export async function RevokeCertificateAction(id: string, reason: string): Result<Certificate> {
  return call<Certificate>(`/certificates/${encodeURIComponent(id)}/revoke`, "PATCH", { reason });
}

export async function VerifyCertificateAction(code: string): Result<CertificateCheck> {
  return call<CertificateCheck>(`/certificates/verify/${encodeURIComponent(code)}`);
}
