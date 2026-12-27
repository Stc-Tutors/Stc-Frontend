"use client";

import WidgetBoundary from "@/components/shared/WidgetBoundary";
import InlineLoader from "@/components/shared/InlineLoader";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, GraduationCap, Star, Activity, Wallet } from "lucide-react";
import { formatMoney } from "@/lib/money";
import { GetAdminOverviewAction, GetTutorPerformanceReportAction } from "@/reads/admin";
import { AdminOverview } from "@/types/admin";
import SchoolPerformanceChart from "@/components/adminDashboard/SchoolPerformanceChart";
import AdminCalendar from "@/components/adminDashboard/AdminCalendar";
import AnnouncementFeed from "@/components/adminDashboard/AnnouncementFeed";
import UserManagementTable from "@/components/adminDashboard/UserManagementTable";
import AdminFinanceChart from "@/components/adminDashboard/AdminFinanceChart";
import { useUser } from "@/contexts/user-context";
import { isAdminOrAbove, isSuperOrAlmighty } from "@/lib/roles";
import { HodPermission } from "@/types/hod";

export default function AdminDashboardPage() {
  const { user, isLoading: isLoadingUser, permissions, hodAssignment, hasHodPermission } = useUser();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [platformRating, setPlatformRating] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // GET /admin/reports/overview (and the tutor-performance report) are
  // gated to STC_ADMIN/TUTOR_ADMIN/SUPER_ADMIN/ALMIGHTY_ADMIN on the backend
  // - a dedicated UserRole.HOD user (no other role) 403s on both, so this
  // platform-wide view only ever loads for an actual admin-or-above viewer.
  // A pure HOD instead sees their own scope below.
  const isAdminViewer = !isLoadingUser && !!user && isAdminOrAbove(user.role);

  useEffect(() => {
    queueMicrotask(() => {
      if (!isAdminViewer) {
        setIsLoading(false);
        return;
      }
      const load = async () => {
        // Both asked for at once; the headline numbers show as soon as they are in, the rating (a slower report) follows.
        const tutorsRead = GetTutorPerformanceReportAction();
        const [res] = await GetAdminOverviewAction();
        setOverview(res?.data ?? null);
        setIsLoading(false);

        const [tutorsRes] = await tutorsRead;
        const rated = (tutorsRes?.data ?? []).filter((t) => t.totalRatings > 0);
        setPlatformRating(
          rated.length > 0 ? rated.reduce((sum, t) => sum + (t.averageRating ?? 0), 0) / rated.length : null
        );
      };
      load();
    });
  }, [isAdminViewer]);

  if (isLoadingUser) return <InlineLoader />;

  if (!isAdminViewer) {
    return (
      <div className="space-y-6">
        <section className="bg-blue-600 p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-bold text-white">HOD Overview</h2>
          <p className="text-white mt-1">Where to act on your Head of Department responsibilities.</p>
        </section>

        {/* Only offer what this HOD's scope actually lets them open - the rest would land on an access notice. */}
        {!hodAssignment || hodAssignment.hodScopes.length === 0 ? (
          <p className="text-sm text-gray-600">
            You haven&apos;t been given a Head of Department scope yet. A Super Admin needs to assign one before anything
            appears here.
          </p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {hasHodPermission(HodPermission.VIEW_REPORTS) && (
              <Link href="/lms-home/admin/hod-reports" className="text-sm text-blue-600 hover:underline whitespace-nowrap">
                HOD Reports →
              </Link>
            )}
            {hasHodPermission(HodPermission.MANAGE_UNASSIGNED_QUEUE) && (
              <Link href="/lms-home/admin/hod-unassigned-queue" className="text-sm text-blue-600 hover:underline whitespace-nowrap">
                Unassigned Queue →
              </Link>
            )}
          </div>
        )}
      </div>
    );
  }

  const enrolledStudents = overview?.enrollmentsByStatus?.ENROLLED ?? 0;
  const teachers = overview?.usersByRole?.TUTOR ?? 0;
  const activeSessions = overview
    ? Object.entries(overview.enrollmentsByStatus)
        .filter(([status]) => status === "ENROLLED")
        .reduce((sum, [, count]) => sum + count, 0)
    : 0;

  const cards = [
    { title: "Enrolled Students", value: enrolledStudents, icon: Users, iconColor: "text-blue-500", bgColor: "bg-blue-100" },
    { title: "Teachers", value: teachers, icon: GraduationCap, iconColor: "text-purple-500", bgColor: "bg-purple-100" },
    {
      title: "LMS Rating",
      value: platformRating != null ? platformRating.toFixed(1) : "—",
      icon: Star,
      iconColor: "text-amber-500",
      bgColor: "bg-amber-100",
    },
    { title: "Active Enrollments", value: activeSessions, icon: Activity, iconColor: "text-green-500", bgColor: "bg-green-100" },
    // Revenue this month in every currency, each on its own (only for admins who can see finance - otherwise the list is empty).
    ...(overview?.revenueMTDByCurrency?.length
      ? [
          {
            title: "Revenue this month",
            value: overview.revenueMTDByCurrency.map((r) => formatMoney(r.total, r.currency)).join(" · "),
            icon: Wallet,
            iconColor: "text-emerald-500",
            bgColor: "bg-emerald-100",
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <section className="bg-blue-600 p-6 rounded-lg shadow-sm">
        <h2 className="text-xl font-bold text-white">Admin Overview</h2>
        <p className="text-white mt-1">Platform-wide users, courses, enrollments and revenue at a glance.</p>
      </section>

      {/* A new STC/Tutor Admin has no permissions until a Super Admin assigns some (secure by default) - say so
          instead of showing a wall of zeros as if the platform were empty. */}
      {user && !isSuperOrAlmighty(user.role) && Array.isArray(permissions) && permissions.length === 0 && (
        <div role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Your account doesn&apos;t have any access yet, so the numbers below will show zero. Ask a Super Admin to
          grant your permissions.
        </div>
      )}

      {isLoading ? (
        <p className="text-sm text-gray-500">Loading overview...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map(({ title, value, icon: Icon, iconColor, bgColor }) => (
            <div key={title} className="flex items-center gap-4 p-4 rounded-lg bg-white shadow-sm">
              <div className={`rounded-md p-3 ${bgColor}`}>
                <Icon className={`w-6 h-6 ${iconColor}`} />
              </div>
              <div>
                <p className="text-2xl font-semibold text-gray-800">{value.toLocaleString?.() ?? value}</p>
                <p className="text-sm text-gray-600">{title}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WidgetBoundary name="the performance chart">
          <SchoolPerformanceChart  />
        </WidgetBoundary>
        <WidgetBoundary name="the calendar">
          <AdminCalendar  />
        </WidgetBoundary>
        <WidgetBoundary name="the finance chart">
          <AdminFinanceChart  />
        </WidgetBoundary>
        <WidgetBoundary name="announcements">
          <AnnouncementFeed  />
        </WidgetBoundary>
      </div>

      <WidgetBoundary name="the user table">
        <UserManagementTable  />
      </WidgetBoundary>
    </div>
  );
}
