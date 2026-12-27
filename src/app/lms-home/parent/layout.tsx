"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import DisplayControls from "@/components/shared/display-controls";
import PromoPopup from "@/components/promo-popup";
import { DesktopSidebarToggle, useSidebarCollapsed } from "@/components/shared/sidebar-collapse";
import "keen-slider/keen-slider.min.css";
import { SelectedStudentProvider } from "@/contexts/selected-student-context";

import {
  Home,
  Calendar,
  Users,
  Search,
  Menu,
  MessageSquare,
  BarChart2,
  UserRound,
  Headphones,
  BookOpen,
  Bell,
  LogOut,
  CreditCard,
  ClipboardList,
  UserPlus,
  Gift,
  ShoppingBag,
  CalendarDays,
  GraduationCap,
  FolderOpen,
  PlayCircle,
  Wallet,
  Hourglass,
  Award,
} from "lucide-react";
import BrandLogo from "@/components/shared/BrandLogo";
import OrgBrandStrip from "@/components/org/OrgBrandStrip";
import { brandActiveStyle, useOrgBranding } from "@/components/org/useOrgBranding";
import LogoutButton from "@/components/shared/LogoutButton";
import { UserProfileDropdown } from "@/components/user-profile-dropdown";
import NotificationBell from "@/components/notification-bell";
import { NavCount, useSectionBadges } from "@/lib/section-badges";
import AnnouncementsOverlay from "@/components/announcements-overlay";
import { ChildSwitcherDropdown } from "@/components/child-switcher-dropdown";
import AccessRestrictionGate from "@/components/shared/AccessRestrictionGate";

// export const metadata = {
//   title: "STC Tutors LMS",
//   description: "Tutor & Student Portal",
// };

const sidebarLinks = [
  { label: "Dashboard", icon: Home, href: "/lms-home/parent/dashboard" },
  { label: "Enrollment", icon: ClipboardList, href: "/lms-home/parent/enrollment" },
  { label: "Marketplace", icon: ShoppingBag, href: "/lms-home/parent/marketplace" },
  { label: "Tutors", icon: GraduationCap, href: "/lms-home/parent/tutors" },
  { label: "Schedule", icon: Calendar, href: "/lms-home/parent/scheduling" },
  { label: "Classroom", icon: Users, href: "/lms-home/parent/classroom" },
  { label: "Hours & Reports", icon: Hourglass, href: "/lms-home/parent/hours" },
  { label: "Resources", icon: FolderOpen, href: "/lms-home/parent/resources" },
  { label: "Certificates", icon: Award, href: "/lms-home/parent/certificates" },
  { label: "Video Courses", icon: PlayCircle, href: "/lms-home/parent/video-courses" },
  { label: "Exams", icon: ClipboardList, href: "/lms-home/parent/exams" },
  { label: "Mock Exams", icon: GraduationCap, href: "/lms-home/parent/mock-exams" },
  { label: "Assessment", icon: CalendarDays, href: "/lms-home/parent/assessment" },
  { label: "Messages", icon: MessageSquare, href: "/lms-home/parent/messages" },
  { label: "Analytics", icon: BarChart2, href: "/lms-home/parent/analytics" },
  { label: "Subscription", icon: CreditCard, href: "/lms-home/parent/subscription" },
  { label: "Payments", icon: CreditCard, href: "/lms-home/parent/payments" },
  { label: "Wallet", icon: Wallet, href: "/lms-home/parent/wallet" },
  { label: "Refer & Earn", icon: Gift, href: "/lms-home/parent/refer-earn" },
  { label: "Add Child", icon: UserPlus, href: "/lms-home/parent/add-child" },
  { label: "Profile", icon: UserRound, href: "/lms-home/parent/profile" },
  { label: "Support", icon: Headphones, href: "/lms-home/parent/complaints" },
  { label: "Notifications", icon: Bell, href: "/lms-home/parent/notification", badge: true },
];

// Spotlight targets for the first-login walkthrough - see OnboardingTour.
const TOUR_TARGETS: Record<string, string> = {
  Dashboard: "tour-dashboard",
  Enrollment: "tour-enrollment",
  Tutors: "tour-tutors",
  Schedule: "tour-schedule",
  Wallet: "tour-wallet",
  Messages: "tour-messages",
};

export default function LMSLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const orgBranding = useOrgBranding();
  const { total: unreadTotal, countFor } = useSectionBadges();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarCollapsed, toggleSidebarCollapsed] = useSidebarCollapsed();
  // Close the mobile drawer whenever the user navigates.
  useEffect(() => {
    queueMicrotask(() => {
      setIsSidebarOpen(false);
    });
  }, [pathname]);

  return (
    <AccessRestrictionGate role="PARENT">
    <SelectedStudentProvider>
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
            {sidebarLinks
            .filter(({ label }) => !["Support", "Notifications"].includes(label))
            .map(({ label, icon: Icon, href, badge }) => (
            <Link
            key={label}
            href={href}
            data-tour={TOUR_TARGETS[label]}
            style={pathname === href ? brandActiveStyle(orgBranding) : undefined}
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
                            href="/lms-home/parent/complaints"
                            className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-gray-600 transition-colors duration-200 hover:bg-blue-100 hover:text-blue-600 whitespace-nowrap">
                                <Headphones className="w-5 h-5" />
                                Support
                                </Link>
                                
                                {/* Notifications */}
                                <Link
                                href="/lms-home/parent/notification"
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
        <OrgBrandStrip />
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
          <div className="relative w-full max-w-xs min-w-0 hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
            <input
              type="text"
              id="search"
              name="search"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-1.5 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
            />
          </div>

          {/* Icons */}
          <div className="flex items-center gap-0 min-[400px]:gap-1 sm:gap-2 shrink-0">
            <span data-tour="tour-child-switcher">
              <ChildSwitcherDropdown />
            </span>

            <Link
              href="/lms-home/parent/messages"
              title="Messages"
              className="group relative p-2 rounded-full hover:bg-gray-100 cursor-pointer transition hidden sm:block"
            >
              <MessageSquare className="w-5 h-5 text-gray-600" />
            </Link>

            <AnnouncementsOverlay />

            <span data-tour="tour-notifications">
              <NotificationBell viewAllHref="/lms-home/parent/notification" />
            </span>

            <DisplayControls />
            <UserProfileDropdown />
          </div>
        </header>

        <PromoPopup />
        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-6">{children}</main>
      </div>
    </div>
    </SelectedStudentProvider>
    </AccessRestrictionGate>
  );
}

