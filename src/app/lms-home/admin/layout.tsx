"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import DisplayControls from "@/components/shared/display-controls";
import { DesktopSidebarToggle, useSidebarCollapsed } from "@/components/shared/sidebar-collapse";

import {
  Home,
  Users,
  BookOpen,
  ClipboardList,
  BarChart2,
  Handshake,
  UserRound,
  Headphones,
  CheckCircle2,
  Bell,
  LogOut,
  Menu,
  Search,
  MessageSquare,
  GraduationCap,
  CreditCard,
  Baby,
  Wallet,
  CalendarClock,
  FileStack,
  Network,
  DollarSign,
  Boxes,
  Tags,
  UsersRound,
  FormInput,
  FolderUp,
  Gift,
  AlertCircle,
  Megaphone,
  RefreshCcw,
  UserCog,
  History,
  FileCheck2,
  Settings,
  ArrowLeftRight,
  Star,
  CalendarDays,
  PlayCircle,
  Award,
} from "lucide-react";
import BrandLogo from "@/components/shared/BrandLogo";
import LogoutButton from "@/components/shared/LogoutButton";
import { UserProfileDropdown } from "@/components/user-profile-dropdown";
import NotificationBell from "@/components/notification-bell";
import { NavCount, useSectionBadges } from "@/lib/section-badges";
import AnnouncementsOverlay from "@/components/announcements-overlay";
import { useUser } from "@/contexts/user-context";
import { AdminPermission } from "@/types/admin-permission";
import { HodPermission } from "@/types/hod";
import { isAdminOrAbove, isSuperOrAlmighty } from "@/lib/roles";
import AccessNotice from "@/components/admin/AccessNotice";

// permission: undefined means always visible (no matching AdminPermission
// exists yet, or the page is universally accessible). superOrAlmightyOnly is
// a role gate, not a permission - for tenant-owner-tier capability
// (Allocation Hub, deep Finance, tenant settings) that a regular STC_ADMIN/
// TUTOR_ADMIN should never see even with every permission granted, since
// permissions can be handed out per-admin while these are SUPER_ADMIN/
// ALMIGHTY_ADMIN by definition (mirrors Stc-SuperAdmin's isSuperOrAlmighty gates).
// hodPermission is additive alongside permission (see stcbe's HodService.assign
// - HOD status never replaces an Admin's/Tutor's own role) - a link with both
// set is visible if EITHER grant is present. hodOnly means "visible to anyone
// holding any HOD scope at all, no specific permission required."
const sidebarLinks: {
  label: string;
  icon: typeof Home;
  href: string;
  badge?: boolean;
  permission?: AdminPermission | AdminPermission[];
  // A single permission, or several treated as OR (any one is enough) - e.g.
  // My Tutors mirrors HodAuthorizationService.getVisibleTutorIds, which
  // resolves off either MANAGE_COURSES or VIEW_REPORTS courses.
  hodPermission?: HodPermission | HodPermission[];
  hodOnly?: boolean;
  superOrAlmightyOnly?: boolean;
  // Backed by admin-role-only APIs with no per-permission grant (reports, subscriptions, an admin's own tutor list) -
  // a pure HOD would open them and only get errors or an empty page.
  adminOnly?: boolean;
}[] = [
  { label: "Dashboard", icon: Home, href: "/lms-home/admin/dashboard" },
  { label: "Students", icon: Users, href: "/lms-home/admin/students", permission: [AdminPermission.CREATE_STUDENTS, AdminPermission.EDIT_STUDENTS, AdminPermission.SUSPEND_STUDENTS, AdminPermission.REMOVE_STUDENTS, AdminPermission.VIEW_ENROLLMENTS] },
  { label: "Parents", icon: Baby, href: "/lms-home/admin/parents", permission: [AdminPermission.CREATE_STUDENTS, AdminPermission.EDIT_STUDENTS, AdminPermission.SUSPEND_STUDENTS, AdminPermission.REMOVE_STUDENTS, AdminPermission.VIEW_ENROLLMENTS] },
  { label: "Tutors", icon: GraduationCap, href: "/lms-home/admin/tutors", permission: [AdminPermission.VIEW_STAFF_ROSTER, AdminPermission.VIEW_USERS] },
  { label: "Users", icon: Users, href: "/lms-home/admin/users", permission: AdminPermission.VIEW_USERS },
  { label: "Campaign Leads", icon: Megaphone, href: "/lms-home/admin/campaign-leads", permission: AdminPermission.VIEW_USERS },
  {
    label: "Messaging Permissions",
    icon: MessageSquare,
    href: "/lms-home/admin/messaging-permissions",
    permission: AdminPermission.MANAGE_MESSAGING_PERMISSIONS,
  },
  {
    label: "Tutor Applications",
    icon: GraduationCap,
    href: "/lms-home/admin/tutor-applications",
    permission: AdminPermission.REVIEW_TUTOR_APPLICATIONS,
    hodPermission: HodPermission.REVIEW_TUTOR_APPLICATIONS,
  },
  {
    label: "Tutor Profile Edits",
    icon: FileCheck2,
    href: "/lms-home/admin/tutor-profile-edits",
    permission: AdminPermission.APPROVE_TUTOR_PROFILE_EDITS,
  },
  { label: "HOD Reports", icon: BarChart2, href: "/lms-home/admin/hod-reports", hodPermission: HodPermission.VIEW_REPORTS },
  // Country / Service Partners: contract, targets, revenue and earnings, and proposals to STC.
  { label: "Partner", icon: Handshake, href: "/lms-home/admin/partner", hodOnly: true },
  {
    label: "My Unassigned Queue",
    icon: ArrowLeftRight,
    href: "/lms-home/admin/hod-unassigned-queue",
    hodPermission: HodPermission.MANAGE_UNASSIGNED_QUEUE,
  },
  {
    // Distinct from the "My Tutors" entry below (an assigned admin's own
    // AdminAssignment-scoped cluster) - this one is HOD-scope-scoped and
    // reachable by a role (e.g. a plain Tutor) that entry is never shown to.
    label: "My Tutors (HOD Scope)",
    icon: UsersRound,
    href: "/lms-home/admin/hod-tutors",
    hodPermission: [HodPermission.MANAGE_COURSES, HodPermission.VIEW_REPORTS],
  },
  {
    label: "Schedule of My Tutors",
    icon: CalendarDays,
    href: "/lms-home/admin/hod-schedule",
    hodPermission: [HodPermission.VIEW_SCHEDULE, HodPermission.MANAGE_COURSES, HodPermission.VIEW_REPORTS],
  },
  { label: "Exams", icon: FileCheck2, href: "/lms-home/admin/exams", permission: AdminPermission.MANAGE_EXAMS },
  // A HOD (who has no admin permission) writes exams too - same page, scoped to their own on the server.
  { label: "Exams", icon: FileCheck2, href: "/lms-home/admin/exams", hodOnly: true },
  { label: "Video Courses", icon: BookOpen, href: "/lms-home/admin/video-courses", permission: AdminPermission.MANAGE_VIDEO_COURSES },
  {
    label: "Curriculum Taxonomy",
    icon: Network,
    href: "/lms-home/admin/curriculum-taxonomy",
    superOrAlmightyOnly: true,
  },
  {
    label: "Service Pricing",
    icon: DollarSign,
    href: "/lms-home/admin/service-pricing",
    superOrAlmightyOnly: true,
  },
  {
    label: "Service Catalog",
    icon: Boxes,
    href: "/lms-home/admin/service-catalog",
    superOrAlmightyOnly: true,
  },
  {
    label: "Taxonomy Options",
    icon: Tags,
    href: "/lms-home/admin/taxonomy-options",
    superOrAlmightyOnly: true,
  },
  {
    label: "Class Groups",
    icon: UsersRound,
    href: "/lms-home/admin/class-groups",
    permission: AdminPermission.MANAGE_TAXONOMY,
  },
  {
    label: "Custom Form Fields",
    icon: FormInput,
    href: "/lms-home/admin/custom-form-fields",
    permission: AdminPermission.MANAGE_TAXONOMY,
  },
  { label: "Enrollments", icon: ClipboardList, href: "/lms-home/admin/enrollments", permission: [AdminPermission.CREATE_STUDENTS, AdminPermission.EDIT_STUDENTS, AdminPermission.SUSPEND_STUDENTS, AdminPermission.REMOVE_STUDENTS, AdminPermission.VIEW_ENROLLMENTS] },
  { label: "Sessions", icon: CalendarClock, href: "/lms-home/admin/sessions", permission: AdminPermission.VIEW_ALL_SCHEDULES },
  { label: "Class Reports", icon: ClipboardList, href: "/lms-home/admin/class-reports", permission: AdminPermission.VIEW_ALL_SCHEDULES },
  { label: "Class Recordings", icon: PlayCircle, href: "/lms-home/admin/recordings", permission: AdminPermission.VIEW_CLASS_RECORDINGS, hodPermission: HodPermission.MANAGE_COURSES },
  {
    label: "Class Feedback",
    icon: Star,
    href: "/lms-home/admin/feedback",
    permission: AdminPermission.APPROVE_RESOURCES,
    hodPermission: [HodPermission.MANAGE_COURSES, HodPermission.VIEW_REPORTS],
  },
  {
    label: "Document Upload",
    icon: FileStack,
    href: "/lms-home/admin/document-upload",
    permission: AdminPermission.APPROVE_RESOURCES,
  },
  {
    label: "Resources",
    icon: FolderUp,
    href: "/lms-home/admin/resources",
    permission: AdminPermission.APPROVE_RESOURCES,
  },
  { label: "Certificates", icon: Award, href: "/lms-home/admin/certificates", permission: AdminPermission.APPROVE_RESOURCES },
  {
    label: "Assignments",
    icon: FileCheck2,
    href: "/lms-home/admin/assignments",
    permission: AdminPermission.APPROVE_RESOURCES,
  },
  {
    label: "Finance",
    icon: Wallet,
    href: "/lms-home/admin/finance",
    permission: AdminPermission.VIEW_FINANCIAL_REPORTS,
  },
  // Mixed-purpose page: any admin can use the self-service referral-link/
  // withdrawal-request section (ungated on the backend), while the
  // admin-only withdrawal approval queue + commission settings are gated
  // inside the page itself via MANAGE_REFERRAL_SETTINGS - left ungated here
  // for the same reason as Reports above.
  { label: "Refer & Earn", icon: Gift, href: "/lms-home/admin/refer-earn" },
  { label: "Subscriptions", icon: CreditCard, href: "/lms-home/admin/subscriptions", adminOnly: true },
  { label: "Messages", icon: MessageSquare, href: "/lms-home/admin/messages" },
  // Mixed-purpose page (financial revenue chart + operational courses-by-status
  // report) - left ungated at the nav level since the operational half is open
  // to any admin; the revenue section gates itself inside the page.
  { label: "Reports", icon: BarChart2, href: "/lms-home/admin/reports", adminOnly: true },
  {
    label: "Complaints",
    icon: AlertCircle,
    href: "/lms-home/admin/complaints",
    permission: AdminPermission.MANAGE_COMPLAINTS,
  },
  {
    label: "Announcements",
    icon: Megaphone,
    href: "/lms-home/admin/announcements",
    permission: AdminPermission.MANAGE_ANNOUNCEMENTS,
  },
  {
    label: "Approvals",
    icon: CheckCircle2,
    href: "/lms-home/admin/approvals",
    permission: [
      AdminPermission.APPROVE_TUTOR_CHANGE_REQUESTS,
      AdminPermission.RESOLVE_TUTOR_NO_SHOW_REPORTS,
      AdminPermission.RESOLVE_PENALTY_APPEALS,
      AdminPermission.APPROVE_RESOURCES,
    ],
  },
  {
    label: "Reschedule Requests",
    icon: RefreshCcw,
    href: "/lms-home/admin/reschedule-requests",
    permission: AdminPermission.APPROVE_RESCHEDULES,
  },
  {
    label: "Schedule Approvals",
    icon: CalendarClock,
    href: "/lms-home/admin/schedule-approvals",
    permission: AdminPermission.MANAGE_SCHEDULES,
  },
  // No permission - GET /users?role=TUTOR is already scoped server-side to
  // the calling admin's assigned cluster, so this is visible to any assigned admin.
  { label: "My Tutors", icon: UserCog, href: "/lms-home/admin/my-tutors", adminOnly: true },
  {
    label: "Allocation Hub",
    icon: ArrowLeftRight,
    href: "/lms-home/admin/allocations",
    superOrAlmightyOnly: true,
  },
  {
    label: "Audit Log",
    icon: History,
    href: "/lms-home/admin/audit-log",
    permission: AdminPermission.VIEW_AUDIT_LOGS,
  },
  {
    label: "Tenant Settings",
    icon: Settings,
    href: "/lms-home/admin/tenant-settings",
    superOrAlmightyOnly: true,
  },
  { label: "Profile", icon: UserRound, href: "/lms-home/admin/profile" },
  { label: "Support", icon: Headphones, href: "/lms-home/admin/messages" },
  { label: "Notifications", icon: Bell, href: "/lms-home/admin/notification", badge: true },
];

// Spotlight targets for the first-login walkthrough - see OnboardingTour.
// Most of these are permission-gated links that won't exist for every admin;
// OnboardingTour skips a step whose target never shows up in the DOM.
const TOUR_TARGETS: Record<string, string> = {
  Dashboard: "tour-dashboard",
  Students: "tour-students",
  Enrollments: "tour-enrollments",
  Finance: "tour-finance",
  Reports: "tour-reports",
  Profile: "tour-profile",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { total: unreadTotal, countFor } = useSectionBadges();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarCollapsed, toggleSidebarCollapsed] = useSidebarCollapsed();
  // Close the mobile drawer whenever the user navigates.
  useEffect(() => {
    queueMicrotask(() => {
      setIsSidebarOpen(false);
    });
  }, [pathname]);
  const [searchTerm, setSearchTerm] = useState("");
  const { user, hasPermission, hodAssignment, hasHodPermission, isLoading } = useUser();

  const isLinkVisible = (link: (typeof sidebarLinks)[number]): boolean => {
    if (link.hodOnly) return !!hodAssignment;
    if (link.adminOnly && !(user && isAdminOrAbove(user.role))) return false;
    const grants: boolean[] = [];
    if (link.permission) grants.push((Array.isArray(link.permission) ? link.permission : [link.permission]).some(hasPermission));
    if (link.hodPermission) {
      const hodPerms = Array.isArray(link.hodPermission) ? link.hodPermission : [link.hodPermission];
      grants.push(hodPerms.some(hasHodPermission));
    }
    return grants.length === 0 || grants.some(Boolean);
  };

  // The sidebar hides pages this person hasn't been granted, but the URL still works - so gate the page itself.
  // Wait for the session/permissions to finish loading first, or everyone would see this for a moment.
  const activeLink = sidebarLinks
    .filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
  const isSuperOrAlmightyViewer = !!user && isSuperOrAlmighty(user.role);
  const blockedLink =
    !isLoading && user && activeLink && !(isLinkVisible(activeLink) && (!activeLink.superOrAlmightyOnly || isSuperOrAlmightyViewer))
      ? activeLink
      : null;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    router.push(`/lms-home/admin/students?search=${encodeURIComponent(searchTerm.trim())}`);
  };

  return (
    <div className="flex h-svh overflow-hidden bg-gray-50 relative">
      {/* Sidebar */}
      {/* Mobile backdrop: tap outside the drawer to close it */}
      {isSidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-gray-950/40 z-30"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed lg:static top-0 left-0 h-full w-64 bg-white border-r shadow-md z-40 overflow-y-auto transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 ${sidebarCollapsed ? "lg:hidden" : "lg:flex"} flex-col justify-between`}
      >
        <div className={`flex items-center justify-between px-5 py-4 border-b ${isSidebarOpen ? "pl-[4.5rem]" : ""} lg:pl-5`}>
          <Link href="/">
            <BrandLogo width={120} height={40} className="object-contain" />
          </Link>
          <button
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close menu"
            className="lg:hidden text-gray-500 hover:text-blue-600 text-3xl font-bold"
          >
            &times;
          </button>
        </div>

        <nav className="px-2 py-4 space-y-2 flex-1">
          {sidebarLinks
            .filter(({ label }) => !["Support", "Notifications"].includes(label))
            .filter(isLinkVisible)
            .filter(({ superOrAlmightyOnly }) => !superOrAlmightyOnly || (user && isSuperOrAlmighty(user.role)))
            .map(({ label, icon: Icon, href, badge }) => (
              <Link
                key={label}
                href={href}
                data-tour={TOUR_TARGETS[label]}
                className={`flex items-center justify-between px-2 py-2 rounded-lg transition-colors duration-200 ${
                  pathname === href
                    ? "bg-blue-100 text-gray-700 hover:text-blue-600 font-medium"
                    : "text-gray-700 hover:bg-blue-100 hover:text-blue-600"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5" />
                  {label}
                </div>
                <NavCount count={badge ? unreadTotal : countFor(href)} />
              </Link>
            ))}
        </nav>

        <div className="px-2 py-4 border-t space-y-2">
          <Link href="/lms-home/manual" className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-gray-600 transition-colors duration-200 hover:bg-blue-100 hover:text-blue-600 whitespace-nowrap">
            <BookOpen className="w-5 h-5" />
            User Manual
          </Link>
          <Link href="/lms-home/admin/messages" className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-gray-600 transition-colors duration-200 hover:bg-blue-100 hover:text-blue-600 whitespace-nowrap">
            <Headphones className="w-5 h-5" />
            Support
          </Link>
          <LogoutButton className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-gray-600 transition-colors duration-200 hover:bg-blue-100 hover:text-blue-600 whitespace-nowrap">
            <LogOut className="w-5 h-5" />
            Logout
          </LogoutButton>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 h-16 bg-white shadow-sm px-3 sm:px-6 flex items-center justify-between gap-2">
          <DesktopSidebarToggle collapsed={sidebarCollapsed} onToggle={toggleSidebarCollapsed} />
          <button
            aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
            className="lg:hidden relative z-50 mr-0 min-[400px]:mr-2 sm:mr-4 p-2 rounded-md hover:bg-blue-100 transition shrink-0"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <Menu className="w-6 h-6 text-gray-700" />
          </button>

          <form onSubmit={handleSearchSubmit} className="relative w-full max-w-xs min-w-0 hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-1.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
            />
          </form>

          <div className="flex items-center gap-0 min-[400px]:gap-1 sm:gap-2 shrink-0">
            <Link
              href="/lms-home/admin/messages"
              title="Messages"
              className="group relative p-2 rounded-full hover:bg-gray-100 cursor-pointer transition"
            >
              <MessageSquare className="w-5 h-5 text-gray-600" />
            </Link>

            <AnnouncementsOverlay />

            <span data-tour="tour-notifications">
              <NotificationBell viewAllHref="/lms-home/admin/notification" />
            </span>

            <DisplayControls />
            <UserProfileDropdown />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-3 sm:p-6">
          {blockedLink ? (
            <AccessNotice pageLabel={blockedLink.label} superAdminOnly={!!blockedLink.superOrAlmightyOnly && !isSuperOrAlmightyViewer} />
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
