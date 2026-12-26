import fetchAPI, { type ApiResponse } from "#fetch";
import { CurriculumNode, CurriculumServiceType } from "@/types/curriculum";

// Powers the Subjects & Schedule step's Country -> Curriculum -> Grade Level
// -> Class/Year -> Subject drill-down, plus the admin taxonomy/pricing/tutor
// pickers. Public/unauthenticated on the backend. Omit `parent` for root
// COUNTRY nodes.
export async function GetCurriculumChildrenAction(
  parent: string | null,
  serviceType?: CurriculumServiceType
): Promise<[ApiResponse<CurriculumNode[]> | null, string | null]> {
  const params = new URLSearchParams();
  if (parent) params.set("parent", parent);
  if (serviceType) params.set("serviceType", serviceType);
  const qs = params.toString();

  const [res, error] = await fetchAPI({
    url: `/public/curriculum-nodes${qs ? `?${qs}` : ""}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<CurriculumNode[]>) : null;
  return [resData, error];
}

// Single-node lookup - used once an EXAM node is selected to surface its
// fullName/description/grades/requiredSubjects/courseCombinations, which
// GetCurriculumChildrenAction doesn't return (it only returns children).
export async function GetCurriculumNodeAction(id: string): Promise<[ApiResponse<CurriculumNode> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/public/curriculum-nodes/${id}`,
    request: { method: "GET", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<CurriculumNode>) : null;
  return [resData, error];
}
