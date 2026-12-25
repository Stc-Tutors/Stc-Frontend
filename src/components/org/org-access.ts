import { UserRole } from "@/types/user";
import type { OrgStaffPermission } from "@/types/organization";

type Who = { role?: string; orgPermissions?: string[]; orgHodTutorIds?: string[] } | null | undefined;

// Whether the signed-in owner / staff member may use a part of the organisation dashboard.
// need: "OWNER" = the owner only; "HOD" = the owner or a head of department; a permission = the owner, or staff the owner gave it to; none = everyone.
export function canOpen(user: Who, need?: OrgStaffPermission | "OWNER" | "HOD"): boolean {
  if (!need) return true;
  if (user?.role === UserRole.ORG_OWNER) return true;
  // A head of department: a staff member the owner gave tutors to oversee.
  if (need === "HOD") return user?.role === UserRole.ORG_STAFF && (user.orgHodTutorIds ?? []).length > 0;
  if (need === "OWNER" || user?.role !== UserRole.ORG_STAFF) return false;
  return (user.orgPermissions ?? []).includes(need);
}

export const isOrgOwner = (user: Who) => user?.role === UserRole.ORG_OWNER;
