"use client";

import { useEffect, useState } from "react";
import { formatDate } from "@/lib/datetime";
import { Check, Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApproveAssignmentAction, RejectAssignmentAction } from "@/server/assignment";
import { GetPendingAssignmentsForAdminAction } from "@/reads/assignment";
import { Assignment, AssignmentCourseRef } from "@/types/assignment";
import ResourcePreviewDialog from "@/components/resources/ResourcePreviewDialog";
import { AssignmentTracker } from "@/components/assignments/assignment-tracker";

// Two views of the same assignments: the approval queue, and everything (approved included) with deadlines and who has handed in.
function ViewSwitch({ view, onChange }: { view: "queue" | "all"; onChange: (v: "queue" | "all") => void }) {
  const tab = (value: "queue" | "all", label: string) => (
    <button
      type="button"
      onClick={() => onChange(value)}
      className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm ${view === value ? "bg-gray-900 text-white" : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`}
    >
      {label}
    </button>
  );
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {tab("queue", "Awaiting approval")}
      {tab("all", "All assignments")}
    </div>
  );
}

export default function AdminAssignmentsPage() {
  const [view, setView] = useState<"queue" | "all">("queue");
  return (
    <div className="bg-white shadow rounded-2xl p-6">
      <div className="mb-4 flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold">Assignments</h1>
      </div>
      <ViewSwitch view={view} onChange={setView} />
      {view === "queue" ? <PendingAssignmentsQueue /> : <AssignmentTracker />}
    </div>
  );
}

function PendingAssignmentsQueue() {
  const [rows, setRows] = useState<Assignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ title: string; url: string } | null>(null);

  const load = async () => {
    setIsLoading(true);
    const [res] = await GetPendingAssignmentsForAdminAction();
    setRows(res?.data ?? []);
    setIsLoading(false);
  };

  useEffect(() => {
    queueMicrotask(() => {
      load();
    });
  }, []);

  const handleApprove = async (id: string) => {
    const [, error] = await ApproveAssignmentAction(id);
    setMessage(error || "Assignment approved - now visible to students");
    load();
  };

  const handleReject = async (id: string) => {
    const reason = prompt("Reason for rejection:");
    if (!reason) return;
    const [, error] = await RejectAssignmentAction(id, reason);
    setMessage(error || "Assignment rejected");
    load();
  };

  const courseTitle = (course: Assignment["course"]) =>
    typeof course === "string" ? course : (course as AssignmentCourseRef).title;
  const creatorName = (createdBy: Assignment["createdBy"]) =>
    typeof createdBy === "string" ? createdBy : `${createdBy.firstName} ${createdBy.lastName}`;

  return (
    <div>
      <p className="text-xs text-gray-500 mb-4">
        Tutors without an assignment auto-approve grant (set by a super admin on their profile) have their
        assignments held here until an admin approves them - students can&apos;t see a pending assignment.
      </p>

      {message && <p className="text-sm text-blue-600 mb-4">{message}</p>}

      {isLoading ? (
        <p className="text-sm text-gray-500 py-4">Loading...</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-gray-500 py-4">No assignments awaiting approval.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Course</TableHead>
              <TableHead>Tutor</TableHead>
              <TableHead>Due</TableHead>
              <TableHead>Attachment</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.title}</TableCell>
                <TableCell>{courseTitle(row.course)}</TableCell>
                <TableCell>{creatorName(row.createdBy)}</TableCell>
                <TableCell className="text-xs text-gray-500">{formatDate(row.dueDate)}</TableCell>
                <TableCell>
                  {(row.attachmentUrl || row.attachment) && (
                    <button
                      onClick={() => setPreview({ title: row.title, url: row.attachment?.url ?? row.attachmentUrl! })}
                      className="flex items-center gap-1 text-blue-600 hover:underline text-xs whitespace-nowrap"
                    >
                      <Paperclip className="w-3 h-3" /> View
                    </button>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2 flex-wrap">
                    <Button aria-label="Approve" size="icon" variant="ghost" onClick={() => handleApprove(row.id)}>
                      <Check className="w-4 h-4 text-green-600" />
                    </Button>
                    <Button aria-label="Reject" size="icon" variant="ghost" onClick={() => handleReject(row.id)}>
                      <X className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {preview && (
        <ResourcePreviewDialog open={!!preview} onOpenChange={(open) => !open && setPreview(null)} title={preview.title} url={preview.url} />
      )}
    </div>
  );
}
