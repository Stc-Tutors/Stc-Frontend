"use client";

import { useEffect, useState } from "react";
import { formatDate } from "@/lib/datetime";
import InlineLoader from "@/components/shared/InlineLoader";
import { formatMoney, formatMoneyCompact } from "@/lib/money";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { GetRevenueReportAction, ListStudentsForAdminAction } from "@/reads/admin";
import { ListAllPayoutRequestsAction } from "@/reads/payout";
import { GetUserByIdAction } from "@/reads/admin";
import { RevenuePoint } from "@/types/admin";
import { PayoutRequest, PayoutRequestStatus } from "@/types/payout";
import { EnrollmentStatus, Student } from "@/types/student";
import { useUser } from "@/contexts/user-context";
import { AdminPermission } from "@/types/admin-permission";
import { MoneyByCurrency, RevenueCurrencySelect } from "@/components/adminDashboard/RevenueCurrency";

function quarterLabel(dateStr: string) {
  const d = new Date(dateStr);
  const q = Math.floor(d.getMonth() / 3) + 1;
  return `${d.getFullYear()} Q${q}`;
}

export default function AdminFinancePage() {
  const { hasPermission } = useUser();
  const canViewFinancialReports = hasPermission(AdminPermission.VIEW_FINANCIAL_REPORTS);

  const [revenue, setRevenue] = useState<RevenuePoint[]>([]);
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);
  const [pendingStudents, setPendingStudents] = useState<Student[]>([]);
  const [tutorNames, setTutorNames] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  // Which currency the revenue chart, expenses and quarterly profit are in - currencies are never added together.
  const [currency, setCurrency] = useState("NGN");

  // Revenue follows the chosen currency on its own, without reloading payouts and students.
  useEffect(() => {
    if (!canViewFinancialReports) return;
    GetRevenueReportAction(currency).then(([res]) => setRevenue(res?.data ?? []));
  }, [currency, canViewFinancialReports]);

  useEffect(() => {
    queueMicrotask(() => {
      if (!canViewFinancialReports) {
        setIsLoading(false);
        return;
      }
      const load = async () => {
        // Asked for together: these do not depend on one another.
        const studentsRead = ListStudentsForAdminAction({ limit: 100 });
        const [payoutsRes] = await ListAllPayoutRequestsAction(PayoutRequestStatus.PAID);
        const payoutRows = payoutsRes?.data ?? [];
        setPayouts(payoutRows);

        // PayoutRequest.tutor is a bare id (never populated server-side) -
        // resolved here so the expenses table shows who was paid, not just a
        // date and an amount.
        const tutorIds = Array.from(new Set(payoutRows.map((p) => p.tutor)));
        if (tutorIds.length > 0) {
          const results = await Promise.all(tutorIds.map((id) => GetUserByIdAction(id)));
          setTutorNames(
            Object.fromEntries(
              results
                .map(([res], i): [string, string] | null =>
                  res?.data ? [tutorIds[i], `${res.data.firstName} ${res.data.lastName}`] : null
                )
                .filter((entry): entry is [string, string] => entry !== null)
            )
          );
        }

        const [studentsRes] = await studentsRead;
        setPendingStudents(
          (studentsRes?.data ?? []).filter(
            (s) =>
              s.enrollmentStatus === EnrollmentStatus.PENDING ||
              s.enrollmentStatus === EnrollmentStatus.PENDING_PARENT_CONFIRMATION
          )
        );

        setIsLoading(false);
      };
      load();
    });
   
  }, [canViewFinancialReports]);

  // Only payouts in the chosen currency count against its revenue (payouts are naira bank transfers today).
  const payoutsInCurrency = payouts.filter((p) => (p.currency || "NGN") === currency);

  const quarterlyProfit = (() => {
    const buckets = new Map<string, { revenue: number; expenses: number }>();
    const ensure = (key: string) => {
      if (!buckets.has(key)) buckets.set(key, { revenue: 0, expenses: 0 });
      return buckets.get(key)!;
    };
    for (const point of revenue) ensure(quarterLabel(point.date)).revenue += point.total;
    for (const p of payoutsInCurrency) {
      if (p.paidAt) ensure(quarterLabel(p.paidAt)).expenses += p.amount;
    }
    return Array.from(buckets.entries())
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .slice(-4)
      .map(([label, b]) => ({ label, profit: b.revenue - b.expenses }));
  })();

  const totalExpenses = payoutsInCurrency.reduce((sum, p) => sum + p.amount, 0);

  if (!canViewFinancialReports) {
    return (
      <div className="bg-white rounded-2xl shadow p-6">
        <p className="text-sm text-gray-500">
          You don&apos;t have permission to view financial reports. Contact a Super Admin if you need access.
        </p>
      </div>
    );
  }

  if (isLoading) return <InlineLoader label="Loading finance data" />;

  return (
    <div className="space-y-6">
      <MoneyByCurrency />
      <div className="bg-white rounded-2xl shadow p-6">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
          <h1 className="text-xl font-bold">Balance Analytics ({currency})</h1>
          <RevenueCurrencySelect value={currency} onChange={setCurrency} />
        </div>
        <p className="text-sm text-gray-500 mb-4">Revenue collected over time</p>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={revenue}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => formatMoneyCompact(v, currency)} />
            <Tooltip formatter={(v: number) => [formatMoney(v, currency), "Revenue"]} />
            <Area type="monotone" dataKey="total" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.15} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="font-semibold mb-4">Pending / Unconfirmed Enrollments</h2>
          {pendingStudents.length === 0 ? (
            <p className="text-sm text-gray-500">None pending.</p>
          ) : (
            <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b">
                  <th className="py-2">Student</th>
                  <th>Parent</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pendingStudents.slice(0, 8).map((s) => (
                  <tr key={s.id} className="border-b last:border-none">
                    <td className="py-2">{s.fullName}</td>
                    <td>{s.parentName || "—"}</td>
                    <td className="text-amber-600">{s.enrollmentStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="font-semibold mb-4">School Expenses (Tutor Payouts, {currency})</h2>
          <p className="text-2xl font-bold mb-3">{formatMoney(totalExpenses, currency)}</p>
          {payoutsInCurrency.length === 0 ? (
            <p className="text-sm text-gray-500">No payouts made in {currency} yet.</p>
          ) : (
            <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b">
                  <th className="py-2">Tutor</th>
                  <th>Date</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {payoutsInCurrency.slice(0, 8).map((p) => (
                  <tr key={p.id} className="border-b last:border-none">
                    <td className="py-2">{tutorNames[p.tutor] ?? "..."}</td>
                    <td>{p.paidAt ? formatDate(p.paidAt) : "—"}</td>
                    <td>{formatMoney(p.amount, p.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="font-semibold mb-4">Quarterly Profit Report ({currency})</h2>
        {quarterlyProfit.length === 0 ? (
          <p className="text-sm text-gray-500">Not enough data yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quarterlyProfit.map((q) => (
              <div key={q.label} className="border rounded-lg p-4 text-center">
                <p className="text-xl font-bold text-gray-900">{formatMoney(q.profit, currency)}</p>
                <p className="text-xs text-gray-500">{q.label} Net Profit</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
