"use client";

import { useState } from "react";
import { formatDate } from "@/lib/datetime";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Download } from "lucide-react";
import { GetEnrollmentsAction } from "@/server/enrollment";
import { GetStudentAttendanceAction } from "@/server/attendance";
import { downloadCsv, toCsv } from "@/lib/csv-export";

// The printable report is written as raw HTML into a window that shares this site's origin, so anything a person typed
// (a tutor's note, a course title) has to be escaped or it would run as script in the student's session.
function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );
}

export default function DownloadReport() {
  const [isLoading, setIsLoading] = useState(false);

  const handleDownload = async (type: "csv" | "pdf") => {
    setIsLoading(true);
    const [enrollmentsRes] = await GetEnrollmentsAction();
    const studentId = enrollmentsRes?.data?.[0]?.id;
    if (!studentId) {
      setIsLoading(false);
      return;
    }

    const [attendanceRes] = await GetStudentAttendanceAction(studentId);
    const records = attendanceRes?.data ?? [];

    if (type === "csv") {
      const csv = toCsv(records, [
        { header: "Date", value: (r) => formatDate(r.date) },
        { header: "Course", value: (r) => (typeof r.course === "string" ? r.course : r.course.title) },
        { header: "Status", value: (r) => r.status },
        { header: "Notes", value: (r) => r.notes ?? "" },
      ]);
      downloadCsv("attendance-report.csv", csv);
    } else {
      const printable = `
        <html><head><title>Attendance Report</title></head>
        <body style="font-family: sans-serif; padding: 24px;">
          <h2>Attendance Report</h2>
          <table border="1" cellpadding="8" cellspacing="0" style="border-collapse: collapse; width: 100%;">
            <thead><tr><th>Date</th><th>Course</th><th>Status</th><th>Notes</th></tr></thead>
            <tbody>
              ${records
                .map(
                  (r) =>
                    `<tr><td>${escapeHtml(formatDate(r.date))}</td><td>${escapeHtml(
                      typeof r.course === "string" ? r.course : r.course.title
                    )}</td><td>${escapeHtml(r.status)}</td><td>${escapeHtml(r.notes)}</td></tr>`
                )
                .join("")}
            </tbody>
          </table>
        </body></html>`;
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(printable);
        printWindow.document.close();
        printWindow.print();
      }
    }
    setIsLoading(false);
  };

  return (
    <div className="bg-white-100 text-gray-700 rounded-xl p-4 flex items-center justify-between flex-wrap gap-2 shadow-md">
      <div>
        <h4 className="font-semibold text-lg">Attendance Report</h4>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            disabled={isLoading}
            className="mt-4 w-full flex items-center justify-center gap-2 bg-sky-700 text-white px-4 py-2 rounded-md hover:bg-sky-800"
          >
            <Download className="w-4 h-4" />
            {isLoading ? "Preparing..." : "Download Report"}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => handleDownload("pdf")}>Print / Save as PDF</DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleDownload("csv")}>Download as CSV</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
