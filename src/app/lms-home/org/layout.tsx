"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, Bell, BookOpen, ClipboardCheck, Film, MonitorPlay, FileText, GraduationCap, Home, LayoutTemplate, LogOut, Menu, MessageSquare, PieChart, Shuffle, UserRound, Users, UsersRound, X } from "lucide-react";
import { useUser } from "@/contexts/user-context";
import { UserRole } from "@/types/user";
import type { OrgStaffPermission } from "@/types/organization";
import { canOpen } from "@/components/org/org-access";
import BrandLogo from "@/components/shared/BrandLogo";
import OrgBrandStrip from "@/components/org/OrgBrandStrip";
import { brandActiveStyle, useOrgBranding } from "@/components/org/useOrgBranding";
import LogoutButton from "@/components/shared/LogoutButton";
import NotificationBell from "@/components/notification-bell";
import { UserProfileDropdown } from "@/components/user-profile-dropdown";
import DisplayControls from "@/components/shared/display-controls";

// need: "OWNER" = the owner only; a permission = the owner, or staff the owner gave it to; none = everyone.
const links: { label: string; icon: typeof Home; href: string; need?: OrgStaffPermission | "OWNER" | "HOD" }[] = [
  { label: "Overview", icon: Home, href: "/lms-home/org/dashboard" },
  { label: "Your page", icon: LayoutTemplate, href: "/lms-home/org/page-editor", need: "PAGE" },
  { label: "Pricing & share", icon: PieChart, href: "/lms-home/org/modules", need: "OWNER" },
  { label: "Statements", icon: FileText, href: "/lms-home/org/statement", need: "STATEMENTS" },
  { label: "In-app classroom", icon: MonitorPlay, href: "/lms-home/org/usage", need: "STATEMENTS" },
  { label: "Recordings", icon: Film, href: "/lms-home/org/recordings", need: "RECORDINGS" },
  { label: "Learners", icon: Users, href: "/lms-home/org/learners", need: "LEARNERS" },
  { label: "Tutors", icon: GraduationCap, href: "/lms-home/org/tutors", need: "TUTORS" },
  { label: "Courses", icon: BookOpen, href: "/lms-home/org/courses", need: "COURSES" },
  { label: "Certificates", icon: Award, href: "/lms-home/org/certificates", need: "CERTIFICATES" },
  { label: "Allocations", icon: Shuffle, href: "/lms-home/org/allocations", need: "ALLOCATIONS" },
  { label: "Department", icon: ClipboardCheck, href: "/lms-home/org/department", need: "HOD" },
  { label: "Messages", icon: MessageSquare, href: "/lms-home/org/messages", need: "MESSAGES" },
  { label: "Staff", icon: UsersRound, href: "/lms-home/org/staff", need: "OWNER" },
  { label: "Profile", icon: UserRound, href: "/lms-home/org/profile" },
  { label: "Notifications", icon: Bell, href: "/lms-home/org/notification" },
];


// Dashboard for an organisation / independent tutor running their own tutoring service on STC (UserRole.ORG_OWNER), and
// for its staff (UserRole.ORG_STAFF), who see only what the owner gave them.
export default function OrgLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const orgBranding = useOrgBranding();
  const { user } = useUser();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    queueMicrotask(() => setOpen(false));
  }, [pathname]);

  return (
    <div className="relative flex h-svh overflow-hidden bg-gray-50">
      {open && <div className="fixed inset-0 z-30 bg-gray-950/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}
      <aside
        className={`fixed left-0 top-0 z-40 flex h-full w-64 transform flex-col justify-between overflow-y-auto border-r bg-white shadow-md transition-transform duration-300 lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div>
          <div className="flex items-center justify-between border-b px-5 py-4">
            <Link href="/">
              <BrandLogo width={120} height={40} className="object-contain" />
            </Link>
            <button onClick={() => setOpen(false)} className="text-gray-500 lg:hidden" aria-label="Close menu">
              <X className="size-6" />
            </button>
          </div>
          <nav className="space-y-1 px-2 py-4">
            {links.filter((l) => canOpen(user, l.need)).map(({ label, icon: Icon, href }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                style={pathname === href ? brandActiveStyle(orgBranding) : undefined}
                className={`flex items-center gap-3 rounded-lg px-2 py-2 transition-colors ${pathname === href ? "bg-blue-100 font-medium text-gray-800" : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"}`}
              >
                <Icon className="size-5" aria-hidden="true" /> {label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="space-y-1 border-t px-2 py-4">
          <Link href="/lms-home/manual" className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-gray-600 transition-colors hover:bg-blue-50 hover:text-blue-600 whitespace-nowrap">
            <BookOpen className="size-5" aria-hidden="true" /> User Manual
          </Link>
          <LogoutButton className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-gray-600 transition-colors hover:bg-blue-50 hover:text-blue-600 whitespace-nowrap">
            <LogOut className="size-5" aria-hidden="true" /> Logout
          </LogoutButton>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <OrgBrandStrip />
        <header className="sticky top-0 flex h-16 items-center justify-between gap-2 bg-white px-3 shadow-sm sm:px-6">
          <button aria-label="Open menu" className="rounded-md p-2 hover:bg-blue-100 lg:hidden" onClick={() => setOpen(true)}>
            <Menu className="size-6 text-gray-700" />
          </button>
          <span className="hidden font-semibold text-gray-700 lg:block">{user?.role === UserRole.ORG_STAFF ? "Organisation staff" : "Your tutoring service"}</span>
          <div className="flex items-center gap-2">
            <NotificationBell viewAllHref="/lms-home/org/notification" />
            <DisplayControls />
            <UserProfileDropdown />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-3 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
