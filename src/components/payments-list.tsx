"use client";

import { useState } from "react";
import { formatDate } from "@/lib/datetime";
import { formatMoney } from "@/lib/money";
import { CreditCard } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { GetPaymentsOverviewAction, VerifyPaymentAction, type PaymentsOverview } from "@/server/payment";
import { Payment, PaymentStatus } from "@/types/payment";
import { unwrap, useCachedQuery } from "@/lib/client-cache";
import { ToastError, ToastSuccess } from "@/components/ui/custom/toast";
import { LocalPriceNote } from "@/components/local-price-note";
import { createCheckout } from "@/lib/checkout";

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatMonth(month: string): string {
  const [year, m] = month.split("-").map(Number);
  return `${MONTH_LABELS[(m ?? 1) - 1]} '${String(year).slice(2)}`;
}

const STATUS_STYLES: Record<PaymentStatus, string> = {
  [PaymentStatus.COMPLETED]: "bg-green-50 text-green-700 border-green-200",
  [PaymentStatus.PENDING]: "bg-amber-50 text-amber-700 border-amber-200",
  [PaymentStatus.FAILED]: "bg-red-50 text-red-700 border-red-200",
  [PaymentStatus.REFUNDED]: "bg-gray-100 text-gray-700 border-gray-200",
};

interface PaymentsListProps {
  // "parent" pays for linked children (student.fullName can differ from the
  // account holder); "student" is a self-registering student (STUDENT-role
  // account with its own email - see StudentService.enroll's email check)
  // paying for their own enrollment. Same GetPaymentsAction/VerifyPaymentAction
  // either way - a Payment.user is always whoever actually paid.
  variant: "parent" | "student";
}

// Shared by the parent and self-paying-student Payments pages - identical
// list/resume/verify behavior, only the copy differs (see `variant`).
export default function PaymentsList({ variant }: PaymentsListProps) {
  // Cached and realtime-refreshed (the server's `payments` invalidation fires
  // when a charge completes), so returning to this page is instant and a payment
  // that just settled shows up without a manual reload.
  const { data, error: loadError, isLoading, refresh } = useCachedQuery<PaymentsOverview>(
    "payments",
    async () => (await unwrap(GetPaymentsOverviewAction())) ?? { payments: [], summary: null },
    { ttl: 20_000, tags: ["payments"] }
  );
  const payments = data?.payments ?? [];
  const summary = data?.summary ?? null;
  const error = loadError?.message ?? null;
  const [payingId, setPayingId] = useState<string | null>(null);

  // In-app Paystack popup (not a new-tab hosted-checkout redirect) so we get
  // an onSuccess callback to verify against - a new-tab redirect leaves this
  // app with no way to learn the outcome besides Paystack's webhook, which is
  // exactly the gap that leaves a paid enrollment stuck showing "Pending".
  const completePayment = async (payment: Payment) => {
    setPayingId(payment.id);
    const popup = await createCheckout(payment);
    popup.resumeTransaction(payment.accessCode, {
      onSuccess: async () => {
        const [res, verifyError] = await VerifyPaymentAction(payment.reference);
        if (verifyError) ToastError(verifyError);
        else if (res?.data?.status === PaymentStatus.COMPLETED) ToastSuccess("Payment successful");
        else ToastSuccess("Payment received - it will show as paid here as soon as it's confirmed.");
        setPayingId(null);
        void refresh();
      },
      onCancel: () => {
        setPayingId(null);
      },
      onError: (err) => {
        ToastError(err?.message || "Payment failed. Please try again.");
        setPayingId(null);
      },
    });
  };

  // For a payment that actually went through on Paystack's side but is
  // still stuck PENDING here (missed/delayed webhook) - re-checks directly
  // with Paystack without reopening a checkout for an already-paid charge.
  const checkStatus = async (payment: Payment) => {
    setPayingId(payment.id);
    const [res, verifyError] = await VerifyPaymentAction(payment.reference);
    if (verifyError) {
      ToastError(verifyError);
    } else if (res?.data?.status === PaymentStatus.COMPLETED) {
      ToastSuccess("Payment confirmed");
    } else {
      ToastError("Still not confirmed as paid - if you already paid, please contact support.");
    }
    setPayingId(null);
    void refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Payments &amp; Invoices</h1>
        <p className="text-gray-500 text-sm">
          {variant === "parent"
            ? "A record of every payment made for your children's enrollments."
            : "A record of every payment made for your enrollments."}
        </p>
      </div>

      {summary && summary.totalSpent > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Spending Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {summary.currency} {summary.totalSpent.toLocaleString()}
                </p>
                <LocalPriceNote variant="short" amount={summary.totalSpent} currency={summary.currency} className="block text-xs text-gray-500" />
                <p className="text-sm text-gray-500">Total spent all-time</p>
                {!!summary.otherTotals?.length && (
                  <p className="text-xs text-gray-500">
                    Also paid: {summary.otherTotals.map((t) => formatMoney(t.total, t.currency)).join(" · ")}
                  </p>
                )}
              </div>
              {variant === "parent" && summary.byChild.length > 1 && (
                <div className="space-y-1">
                  <p className="text-sm text-gray-500 mb-1">By child</p>
                  {summary.byChild.map((c) => (
                    <div key={c.studentId ?? "other"} className="flex justify-between flex-wrap gap-2 text-sm">
                      <span className="text-gray-600">{c.studentName}</span>
                      <span className="font-medium">
                        {summary.currency} {c.total.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {summary.byMonth.length > 1 && (
              <div>
                <p className="text-sm text-gray-500 mb-2">Spend over time</p>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={summary.byMonth.map((p) => ({ name: formatMonth(p.month), value: p.total }))}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value: number) => [formatMoney(value, summary.currency), "Spent"]} />
                    <Bar dataKey="value" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Payment history</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <p className="text-sm text-gray-500 py-4">Loading payments...</p>}
          {error && !isLoading && <p className="text-sm text-red-600 py-4">Failed to load payments: {error}</p>}

          {!isLoading && !error && payments.length === 0 && (
            <div className="text-center py-10 space-y-2">
              <CreditCard className="w-10 h-10 mx-auto text-gray-500" />
              <p className="text-sm text-gray-500">No payments yet.</p>
            </div>
          )}

          {!isLoading && !error && payments.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  {variant === "parent" && <TableHead>Child</TableHead>}
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="max-w-xs truncate">{payment.description || "-"}</TableCell>
                    {variant === "parent" && <TableCell>{payment.student?.fullName ?? "-"}</TableCell>}
                    <TableCell className="whitespace-nowrap">
                      {payment.currency} {payment.amount?.toLocaleString()}
                      <LocalPriceNote variant="short" amount={payment.amount ?? 0} currency={payment.currency} className="block text-xs text-gray-500" />
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={STATUS_STYLES[payment.status]}>
                        {payment.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {payment.paymentDate ? formatDate(payment.paymentDate) : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      {payment.status === PaymentStatus.PENDING && payment.accessCode && (
                        <div className="flex justify-end gap-2 flex-wrap">
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={payingId === payment.id}
                            onClick={() => checkStatus(payment)}
                            title="If you already paid, check whether it's gone through"
                          >
                            Already paid?
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={payingId === payment.id}
                            onClick={() => completePayment(payment)}
                          >
                            {payingId === payment.id ? "Processing..." : "Complete Payment"}
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
