import { type ApiResponse } from "#fetch";
import type { Certificate, IssuableCertificateRow } from "@/types/certificate";
import { read } from "@/lib/read";

type Result<T> = Promise<[ApiResponse<T> | null, string | null]>;

export async function GetMyCertificatesAction(): Result<Certificate[]> {
  return read<Certificate[]>("/certificates/mine");
}

export async function GetIssuableCertificatesAction(): Result<IssuableCertificateRow[]> {
  return read<IssuableCertificateRow[]>("/certificates/issuable");
}
