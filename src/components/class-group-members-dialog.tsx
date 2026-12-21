"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatDate } from "@/lib/datetime";
import { ListAllocationEnrollmentsAction } from "@/server/allocation-hub";
import { GetUsersAction } from "@/server/admin";
import { SUBJECT_ENROLLMENT_STATUS_LABELS, SubjectEnrollment } from "@/types/allocation-hub";
import { IClassGroup } from "@/types/service-catalog";
import { User, UserRole } from "@/types/user";

function tutorLabel(row: SubjectEnrollment, tutorsById: Map<string, User>): string {
  const courseEnrollment = typeof row.courseEnrollment === "object" ? row.courseEnrollment : undefined;
  const course = courseEnrollment && typeof courseEnrollment.course === "object" ? courseEnrollment.course : undefined;
  const tutorId = course ? (typeof course.tutor === "string" ? course.tutor : course.tutor?.id) : row.pendingTutor;
  const tutor = tutorId ? tutorsById.get(tutorId) : undefined;
  return tutor ? `${tutor.firstName} ${tutor.lastName}` : tutorId ? "Unknown tutor" : "-";
}

interface Props {
  group: IClassGroup | null;
  onOpenChange: (open: boolean) => void;
}

// Everyone on this class group: each paid learner's subject row with its seat (Confirmed or Waitlisted, recorded when the seat
// was taken and updated on promotion or a move), tutor and tutor-assignment stage. Confirmed first, then the waitlist in the order
// it was joined. A picked cohort also reserves seats for registrations that haven't paid yet - those have no row here until payment,
// so the group's own count can be higher than the confirmed rows listed. Same component in Stc-Frontend and Stc-SuperAdmin.
export default function ClassGroupMembersDialog({ group, onOpenChange }: Props) {
  const [rows, setRows] = useState<SubjectEnrollment[]>([]);
  const [tutorsById, setTutorsById] = useState<Map<string, User>>(new Map());
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async (classGroupId: string) => {
    setIsLoading(true);
    const [[enrollmentsRes, error], [tutorsRes]] = await Promise.all([
      ListAllocationEnrollmentsAction({ classGroup: classGroupId }),
      GetUsersAction({ role: UserRole.TUTOR, limit: 1000 }),
    ]);
    if (error) toast.error(error);
    // Confirmed seats first, then the waitlist in joining order.
    const seatRank = (r: SubjectEnrollment) => (r.groupSeat === "WAITLISTED" ? 1 : 0);
    setRows(
      [...(enrollmentsRes?.data ?? [])].sort(
        (a, b) => seatRank(a) - seatRank(b) || new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      )
    );
    setTutorsById(new Map((tutorsRes?.data ?? []).map((t) => [t.id, t])));
    setIsLoading(false);
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      if (group) load(group.id);
    });
  }, [group, load]);

  const columns: DataTableColumn<SubjectEnrollment>[] = [
    { header: "Student", cell: (row) => <span className="font-medium text-gray-900">{(row.student?.fullName ?? "Removed student")}</span> },
    { header: "Subject", cell: (row) => row.subject },
    {
      header: "Seat",
      cell: (row) =>
        row.groupSeat === "WAITLISTED" ? (
          <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-800">Waitlisted</Badge>
        ) : row.groupSeat === "CONFIRMED" ? (
          <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-800">Confirmed</Badge>
        ) : (
          <span className="text-gray-400">-</span>
        ),
    },
    { header: "Tutor", cell: (row) => <span className="text-gray-500">{tutorLabel(row, tutorsById)}</span> },
    { header: "Tutor stage", cell: (row) => <Badge variant="outline">{SUBJECT_ENROLLMENT_STATUS_LABELS[row.status]}</Badge> },
    { header: "Since", cell: (row) => <span className="text-gray-500">{formatDate(row.createdAt)}</span> },
  ];

  return (
    <Dialog open={!!group} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{group?.label ?? "Class group"}</DialogTitle>
        </DialogHeader>
        {group && (
          <p className="text-sm text-gray-500 -mt-2">
            {group.confirmedCount}/{group.capacity} seats taken
            {group.waitlistCount > 0 ? `, ${group.waitlistCount} waiting` : ""}. Paid learners are listed below with their own seat;
            a registration that hasn&apos;t paid yet holds its seat but only appears here once it pays.
          </p>
        )}
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(row) => row.id}
          isLoading={isLoading}
          emptyMessage="No students on this class group's subject yet."
        />
      </DialogContent>
    </Dialog>
  );
}
