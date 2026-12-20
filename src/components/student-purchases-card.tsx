"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/datetime";
import { formatMoney } from "@/lib/money";
import { GetStudentCoursesAction } from "@/server/course-enrollment";
import { GetPaymentsByUserAction } from "@/server/payment";
import { CourseEnrollment, CourseEnrollmentStatus } from "@/types/course-enrollment";
import { Payment, PaymentStatus } from "@/types/payment";

type StudentPayment = Omit<Payment, "student"> & { student?: string | { id?: string; fullName?: string } };

const idOf = (value: unknown): string | undefined =>
  typeof value === "object" && value ? (value as { id?: string }).id : (value as string | undefined);

// What this student is actually enrolled in and paid for. The profile's service fields come from the registration form only,
// so a course bought straight from a course or share link (no registration form) showed nothing even though the payment and
// the course enrolment both exist.
export default function StudentPurchasesCard({ studentId, payerUserId }: { studentId: string; payerUserId?: string }) {
  const [courses, setCourses] = useState<CourseEnrollment[]>([]);
  const [payments, setPayments] = useState<StudentPayment[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [coursesRes] = await GetStudentCoursesAction(studentId);
      // Needs View Payments: without it the list just isn't shown (null), rather than looking like "nothing paid".
      const [paymentsRes, paymentsError] = payerUserId ? await GetPaymentsByUserAction(payerUserId) : [null, "no payer"];
      if (cancelled) return;
      setCourses(coursesRes?.data ?? []);
      setPayments(
        paymentsError || !paymentsRes?.data
          ? null
          : (paymentsRes.data as StudentPayment[]).filter((p) => idOf(p.student) === studentId)
      );
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [studentId, payerUserId]);

  return (
    <div className="border rounded-lg p-4 space-y-4">
      <h3 className="font-semibold text-gray-800">Courses &amp; payments</h3>
      {loading ? (
        <p className="text-sm text-gray-500">Loading...</p>
      ) : (
        <>
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray-500">Courses enrolled in</p>
            {courses.length === 0 ? (
              <p className="text-sm text-gray-500">Not enrolled in any course yet.</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {courses.map((c) => (
                  <li key={c.id} className="py-2 flex items-center justify-between gap-3 flex-wrap text-sm">
                    <span className="font-medium text-gray-800">{typeof c.course === "object" ? c.course.title : "Course"}</span>
                    <span className="flex items-center gap-2 text-xs text-gray-500">
                      Since {formatDate(c.enrolledAt)}
                      <Badge variant={c.status === CourseEnrollmentStatus.ACTIVE ? "success" : "outline"}>{c.status}</Badge>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {payments && (
            <div className="space-y-2 border-t border-gray-100 pt-3">
              <p className="text-xs font-medium text-gray-500">Payments for this student</p>
              {payments.length === 0 ? (
                <p className="text-sm text-gray-500">No payments recorded.</p>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {payments.map((p) => (
                    <li key={p.id} className="py-2 flex items-center justify-between gap-3 flex-wrap text-sm">
                      <span className="text-gray-800">{p.description || "Payment"}</span>
                      <span className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="font-medium text-gray-800">{formatMoney(p.amount, p.currency)}</span>
                        {p.paymentDate && formatDate(p.paymentDate)}
                        <Badge variant={p.status === PaymentStatus.COMPLETED ? "success" : "outline"}>
                          {p.status === PaymentStatus.COMPLETED ? "Paid" : p.status}
                        </Badge>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
