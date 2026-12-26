import fetchAPI, { type ApiResponse } from "#fetch";

// GET a JSON endpoint of the API. For the functions in src/reads.
export async function read<T>(url: string): Promise<[ApiResponse<T> | null, string | null]> {
  const [res, error] = await fetchAPI({ url, request: { method: "GET", headers: { "Content-Type": "application/json" } } });
  if (!res) return [null, error];
  try {
    return [(await res.json()) as ApiResponse<T>, null];
  } catch {
    return [null, "Could not read the server response"];
  }
}
