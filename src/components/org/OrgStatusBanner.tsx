import { AlertTriangle, CheckCircle2, Clock, XCircle } from "lucide-react";
import type { Organization } from "@/types/organization";

export default function OrgStatusBanner({ org }: { org: Organization }) {
  const map = {
    PENDING: { Icon: Clock, cls: "border-amber-200 bg-amber-50 text-amber-900", text: "STC is reviewing your application. You can prepare your page and modules now - they will be reviewed too." },
    APPROVED: { Icon: CheckCircle2, cls: "border-emerald-200 bg-emerald-50 text-emerald-900", text: `You're approved. Your page is at stctutors.com/go/${org.slug}.` },
    REJECTED: { Icon: XCircle, cls: "border-red-200 bg-red-50 text-red-900", text: `Your application was not approved.${org.reviewNote ? ` Reason: ${org.reviewNote}` : ""}` },
    SUSPENDED: { Icon: AlertTriangle, cls: "border-red-200 bg-red-50 text-red-900", text: `Your organisation is suspended and your page is offline.${org.reviewNote ? ` Reason: ${org.reviewNote}` : ""}` },
  }[org.status];
  return (
    <div className={`flex items-start gap-3 rounded-xl border p-4 ${map.cls}`} role="status">
      <map.Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <p className="text-sm">{map.text}</p>
    </div>
  );
}
