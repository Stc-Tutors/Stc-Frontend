"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import DisplayControls from "@/components/shared/display-controls";
import TutorReferencesBanner from "@/components/tutor-references-banner";
import { referencesLocked } from "@/lib/tutor-references";
import { DesktopSidebarToggle, useSidebarCollapsed } from "@/components/shared/sidebar-collapse";
import "keen-slider/keen-slider.min.css";
import { GetMyTutorProfileAction } from "@/reads/tutor-profile";
import { GetMyTutorApplicationAction } from "@/reads/tutor-application";
import { TutorApplicationStatus } from "@/types/tutor-application";

import {
  Home,
  Calendar,
  Users,
  Handshake,
  Search,
  Menu,
  MessageSquare,
  BookOpen,
  BarChart2,
  Headphones,
  Bell,
  LogOut,
  FileUser,
  CircleUserRound,
  Target,
  FolderUp,
  Gift,
  UserCheck,
  Hourglass,
  Star,
  CalendarDays,
  ClipboardList,
  Award,
} from "lucide-react";
import BrandLogo from "@/components/shared/BrandLogo";
import LogoutButton from "@/components/shared/LogoutButton";
import { UserProfileDropdown } from "@/components/user-profile-dropdown";
import NotificationBell from "@/components/notification-bell";
import { NavCount, useSectionBadges } from "@/lib/section-badges";
import AnnouncementsOverlay from "@/components/announcements-overlay";
import { useUser } from "@/contexts/user-context";
import { HodPermission } from "@/types/hod";
import { Network } from "lucide-react";

// export const metadata = {
//   title: "STC Tutors LMS",
//   description: "Tutor & Student Portal",
// };

const sidebarLinks = [
  { label: "Dashboard", icon: Home, href: "/lms-home/tutor/dashboard" },
  { label: "Schedule", icon: Calendar, href: "/lms-home/tutor/scheduling" },
  { label: "Pending Assignments", icon: UserCheck, href: "/lms-home/tutor/pending-assignments" },
  { label: "Classroom", icon: Users, href: "/lms-home/tutor/classroom" },
  { label: "Reports Due", icon: FileUser, href: "/lms-home/tutor/reports-due" },
  { label: "My Hours", icon: Hourglass, href: "/lms-home/tutor/hours" },
  { label: "Student Progress", icon: Target, href: "/lms-home/tutor/student-progress" },
  { label: "Assignments", icon: BookOpen, href: "/lms-home/tutor/assignments" },
  { label: "Exams", icon: ClipboardList, href: "/lms-home/tutor/exams" },
  { label: "Messages", icon: MessageSquare, href: "/lms-home/tutor/messages" },
  { label: "Your Account", icon: CircleUserRound, href: "/lms-home/tutor/your-account" },
  { label: "Refer & Earn", icon: Gift, href: "/lms-home/tutor/refer-earn" },
  { label: "Analytics", icon: BarChart2, href: "/lms-home/tutor/analytics" },
  { label: "Resources", icon: FolderUp, href: "/lms-home/tutor/resources" },
  { label: "Certificates", icon: Award, href: "/lms-home/tutor/certificates" },
  { label: "Profile", icon: FileUser, href: "/lms-home/tutor/profile-details" },
  // Support is the complaints/help centre, as it is for parents and students. It used to open Messages (already
  // listed above) with a separate "Complaints" entry beside it.
  { label: "Support", icon: Headphones, href: "/lms-home/tutor/complaints" },
  { label: "Notifications", icon: Bell, href: "/lms-home/tutor/notification", badge: true },
];

// HOD status is additive (see stcbe's HodService.assign) - a Tutor who
// also holds hodScopes keeps this entire sidebar and simply gains these
// extra entries on top, pointing at the same shared pages the Admin area
// uses (permission-gated there too, so nothing extra leaks by linking in).
const HOD_LINKS: {
  label: string;
  icon: typeof Network;
  href: string;
  badge?: boolean;
  // A single permission, or several treated as OR (any one is enough) - see
  // admin/layout.tsx's identical HOD_LINKS shape.
  hodPermission?: HodPermission | HodPermission[];
  hodOnly?: boolean;
}[] = [
  { label: "Tutor Applications", icon: FileUser, href: "/lms-home/admin/tutor-applications", hodPermission: HodPermission.REVIEW_TUTOR_APPLICATIONS },
  { label: "HOD Reports", icon: BarChart2, href: "/lms-home/admin/hod-reports", hodPermission: HodPermission.VIEW_REPORTS },
  { label: "Partner", icon: Handshake, href: "/lms-home/admin/partner", hodOnly: true },
  { label: "My Unassigned Queue", icon: Users, href: "/lms-home/admin/hod-unassigned-queue", hodPermission: HodPermission.MANAGE_UNASSIGNED_QUEUE },
  {
    label: "Class Feedback",
    icon: Star,
    href: "/lms-home/admin/feedback",
    hodPermission: [HodPermission.MANAGE_COURSES, HodPermission.VIEW_REPORTS],
  },
  {
    label: "My Tutors (HOD Scope)",
    icon: Users,
    href: "/lms-home/admin/hod-tutors",
    hodPermission: [HodPermission.MANAGE_COURSES, HodPermission.VIEW_REPORTS],
  },
  {
    label: "Schedule of My Tutors",
    icon: CalendarDays,
    href: "/lms-home/admin/hod-schedule",
    hodPermission: [HodPermission.VIEW_SCHEDULE, HodPermission.MANAGE_COURSES, HodPermission.VIEW_REPORTS],
  },
];

// Spotlight targets for the first-login walkthrough - see OnboardingTour.
const TOUR_TARGETS: Record<string, string> = {
  Dashboard: "tour-dashboard",
  Schedule: "tour-schedule",
  "Pending Assignments": "tour-pending-assignments",
  Classroom: "tour-classroom",
  "My Hours": "tour-hours",
  Messages: "tour-messages",
  "Your Account": "tour-account",
};

const ONBOARDING_PATH = "/lms-home/tutor/onboarding";
const VETTING_PATH = "/lms-home/tutor/vetting";
// Account basics stay reachable while onboarding/vetting is pending: profile (incl. change password), notifications, support.
const REFERENCES_PATH = "/lms-home/tutor/references";
const GATE_ALLOWED_PATHS = ["/lms-home/tutor/profile", "/lms-home/tutor/notification", "/lms-home/tutor/your-account", "/lms-home/tutor/complaints", REFERENCES_PATH];
const isGateAllowed = (path: string) => GATE_ALLOWED_PATHS.some((p) => path.startsWith(p));

export default function LMSLayout({ children }: { children: React.ReactNode }) {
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
  // Until the tutor's application is fully approved, none of the dashboard (and so none of its data calls) is mounted:
  // "checking" shows a blank loader, "held" shows a short status screen, "open" is the normal LMS.
  const [gate, setGate] = useState<"checking" | "held" | "open">("checking");
  const { hodAssignment, hasHodPermission } = useUser();
  const visibleHodLinks = HOD_LINKS.filter((link) => {
    if (link.hodOnly) return !!hodAssignment;
    if (!link.hodPermission) return false;
    const hodPerms = Array.isArray(link.hodPermission) ? link.hodPermission : [link.hodPermission];
    return hodPerms.some(hasHodPermission);
  });

  // Hard gate, not just the tutor-vetting-banner nag: a tutor whose
  // application is APPROVED_PENDING_VETTING can already log in (their
  // account is ACTIVE so they can reach this exact form), but must not be
  // able to browse the rest of the dashboard - allocation eligibility and
  // everything else waits for the Vetting Questionnaire. Also gated while
  // VETTING_SUBMITTED: a reviewer has to confirm the answers before the
  // tutor is treated as vetted (see TutorApplicationService.confirmVetting) -
  // this used to auto-approve on submission, so the tutor went straight
  // through here. Checked ahead of the onboarding check below since
  // completing vetting comes first.
  useEffect(() => {
    if (pathname === VETTING_PATH || isGateAllowed(pathname)) return;
    (async () => {
      const [res] = await GetMyTutorApplicationAction();
      const status = res?.data?.status;
      const notApprovedYet =
        status === TutorApplicationStatus.DRAFT ||
        status === TutorApplicationStatus.PENDING ||
        status === TutorApplicationStatus.RECOMMENDED ||
        status === TutorApplicationStatus.NEEDS_MORE_INFO;
      setGate(notApprovedYet ? "held" : status === TutorApplicationStatus.APPROVED_PENDING_VETTING || status === TutorApplicationStatus.VETTING_SUBMITTED ? "checking" : "open");
      // Past the references deadline with a referee still silent: only the references page (and account basics) open until they are in.
      if (referencesLocked(res?.data)) {
        router.replace(REFERENCES_PATH);
        return;
      }
      if (
        res?.data?.status === TutorApplicationStatus.APPROVED_PENDING_VETTING ||
        res?.data?.status === TutorApplicationStatus.VETTING_SUBMITTED
      ) {
        router.replace(VETTING_PATH);
      }
    })();
  }, [pathname, router]);

  useEffect(() => {
    if (pathname === ONBOARDING_PATH || pathname === VETTING_PATH || isGateAllowed(pathname)) return;
    (async () => {
      const [res] = await GetMyTutorProfileAction();
      const profile = res?.data;
      if (!profile) return;
      // teachingCombinations is the old flat (Country/Curriculum/GradeLevel)
      // shape - superseded by teachingCycles for Academic Tutoring/Exam
      // Prep/Tech Training, and by the flat non-cycle fields below for
      // every other service (Music/Digital Skills/Soft Skills/Career
      // Coaching/Self-Dev/Adult Ed). A tutor who completed the registration
      // wizard's "What You Can Teach" step already has one of these
      // populated - checking teachingCombinations alone (never written by
      // the current wizard) forced every newly-approved tutor back through
      // this onboarding step to re-pick subjects they'd already chosen.
      const hasDeclaredWhatTheyTeach =
        profile.teachingCombinations.length > 0 ||
        (profile.teachingCycles?.length ?? 0) > 0 ||
        (profile.digitalSkillsBundles?.length ?? 0) > 0 ||
        (profile.musicInstruments?.length ?? 0) > 0 ||
        (profile.softSkillsTopics?.length ?? 0) > 0 ||
        (profile.careerCoachingTopics?.length ?? 0) > 0 ||
        (profile.selfDevTopics?.length ?? 0) > 0 ||
        (profile.adultEdFocusAreas?.length ?? 0) > 0;
      // ageLevelsTaught has no equivalent anywhere in the registration
      // wizard (unlike everything checked above, which is carried over from
      // TutorApplication at approval) - it's only ever collected here, so
      // it's the one thing that still sends an otherwise-fully-registered
      // tutor through onboarding.
      const hasDeclaredAgeLevels = (profile.ageLevelsTaught?.length ?? 0) > 0;
      if (!hasDeclaredWhatTheyTeach || !hasDeclaredAgeLevels) {
        router.replace(ONBOARDING_PATH);
      }
    })();
  }, [pathname, router]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    router.push(`/lms-home/tutor/student-list?q=${encodeURIComponent(searchTerm.trim())}`);
  };

  // First-login onboarding and the post-approval Vetting Questionnaire are
  // both bare full-screen steps - no sidebar/topbar chrome, so a tutor can't
  // wander off into the rest of the dashboard before completing either one.
  const exemptFromGate = pathname === ONBOARDING_PATH || pathname === VETTING_PATH || isGateAllowed(pathname);
  if (!exemptFromGate && gate === "checking") {
    return <div className="flex h-svh items-center justify-center bg-gray-50 text-sm text-gray-500">Loading...</div>;
  }
  if (!exemptFromGate && gate === "held") {
    return (
      <div className="mx-auto flex min-h-svh max-w-xl flex-col justify-center gap-4 px-4 py-10 text-center">
        <h1 className="text-xl font-semibold text-gray-900">Your tutor application is not approved yet</h1>
        <p className="text-sm text-gray-600">
          The tutor dashboard opens as soon as an admin approves your application. We will notify you the moment that happens. Until then you can still use your
          profile, notifications and support.
        </p>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-gray-600">
          <Link href="/lms-home/tutor/profile" className="underline whitespace-nowrap">Profile</Link>
          <Link href="/lms-home/tutor/notification" className="underline whitespace-nowrap">Notifications</Link>
          <Link href="/lms-home/tutor/complaints" className="underline whitespace-nowrap">Support</Link>
        </nav>
        <LogoutButton className="mx-auto text-sm text-blue-600 underline">Log out</LogoutButton>
      </div>
    );
  }

  if (pathname === ONBOARDING_PATH || pathname === VETTING_PATH) {
    return (
      <>
        {children}
        <nav className="mx-auto flex max-w-xl flex-wrap justify-center gap-x-6 gap-y-2 px-4 pb-8 text-sm text-gray-600">
          <Link href="/lms-home/tutor/profile" className="underline whitespace-nowrap">Profile</Link>
          <Link href="/lms-home/tutor/notification" className="underline whitespace-nowrap">Notifications</Link>
          <Link href="/lms-home/tutor/profile-details" className="underline whitespace-nowrap">Change password</Link>
          <Link href="/lms-home/tutor/complaints" className="underline whitespace-nowrap">Support</Link>
        </nav>
      </>
    );
  }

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
            className="lg:hidden text-gray-500 hover:text-blue-600 text-3xl font-bold">
                &times;
                </button>
                </div>

          {/* Sidebar Navigation (top section) */}
          <nav className="px-2 py-4 space-y-2">
            {[
              ...sidebarLinks.filter(({ label }) => !["Support", "Notifications"].includes(label)),
              ...visibleHodLinks,
            ]
            .map(({ label, icon: Icon, href, badge }) => (
            <Link
            key={label}
            href={href}
            data-tour={TOUR_TARGETS[label]}
            className={`flex items-center justify-between px-2 py-2 rounded-lg transition-colors duration-200 ${
                pathname === href
                ? "bg-blue-100 text-gray-700 hover:text-blue-600 font-medium"
                : "text-gray-700 hover:bg-blue-100 hover:text-blue-600"}`}>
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

                            {/* Support */}
                            <Link
                            href="/lms-home/tutor/complaints"
                            className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-gray-600 transition-colors duration-200 hover:bg-blue-100 hover:text-blue-600 whitespace-nowrap">
                                <Headphones className="w-5 h-5" />
                                Support
                                </Link>
                                
                                {/* Notifications */}
                                <Link
                                href="/lms-home/tutor/notification"
                                className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-gray-600 transition-colors duration-200 hover:bg-blue-100 hover:text-blue-600 whitespace-nowrap">
                                    <Bell className="w-5 h-5" />
                                    Notifications
<span className="ml-auto"><NavCount count={unreadTotal} /></span>
                                    </Link>
                                    
                                    {/* Logout */}
                                    <LogoutButton
                                    className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-gray-600 transition-colors duration-200 hover:bg-blue-100 hover:text-blue-600 whitespace-nowrap">
                                        <LogOut className="w-5 h-5" />
                                        Logout
                                        </LogoutButton>
                                        </div>
                    </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 h-16 bg-white shadow-sm px-3 sm:px-6 flex items-center justify-between gap-2">
          {/* Hamburger (mobile only) */}
          <DesktopSidebarToggle collapsed={sidebarCollapsed} onToggle={toggleSidebarCollapsed} />
          <button
            aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
            className="lg:hidden relative z-50 mr-0 min-[400px]:mr-2 sm:mr-4 p-2 rounded-md hover:bg-blue-100 transition shrink-0"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <Menu className="w-6 h-6 text-gray-700" />
          </button>

          {/* SearchBar */}
          <form onSubmit={handleSearchSubmit} className="relative w-full max-w-xs min-w-0 hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
            <input
              type="text"
              id="search"
              name="search"
              placeholder="Search your students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-1.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
            />
          </form>

          {/* Icons */}
          <div className="flex items-center gap-0 min-[400px]:gap-1 sm:gap-2 shrink-0">
            <Link
              href="/lms-home/tutor/messages"
              title="Messages"
              className="group relative p-2 rounded-full hover:bg-gray-100 cursor-pointer transition"
            >
              <MessageSquare className="w-5 h-5 text-gray-600" />
            </Link>

            <AnnouncementsOverlay />

            <span data-tour="tour-notifications">
              <NotificationBell viewAllHref="/lms-home/tutor/notification" />
            </span>

            <DisplayControls />
            <UserProfileDropdown />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-6">
          <TutorReferencesBanner />
          {children}
        </main>
      </div>
    </div>
  );
}

