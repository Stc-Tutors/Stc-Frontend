import { UserRole } from "@/types/user";
import type { OrgStaffPermission } from "@/types/organization";

type Who = { role?: string; orgPermissions?: string[] } | null | undefined;

// Whether the signed-in owner / staff member may use a part of the organisation dashboard.
// need: "OWNER" = the owner only; a permission = the owner, or staff the owner gave it to; none = everyone.
export function canOpen(user: Who, need?: OrgStaffPermission | "OWNER"): boolean {
  if (!need) return true;
  if (user?.role === UserRole.ORG_OWNER) return true;
  if (need === "OWNER" || user?.role !== UserRole.ORG_STAFF) return false;
  return (user.orgPermissions ?? []).includes(need);
}

export const isOrgOwner = (user: Who) => user?.role === UserRole.ORG_OWNER;
