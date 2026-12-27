"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Clock, CalendarX } from "lucide-react";
import TutorsCard from "@/components/tutorDashboard/TutorsCard";
import RevenueChart from "@/components/tutorDashboard/RevenueCharts";
import { GetMyCoursesAction } from "@/reads/course";
import { GetMySessionStatsAction, GetMyTutorHoursAction } from "@/reads/lesson";
import { Course, CourseStatus } from "@/types/course";
import { TutorHoursReport, TutorSessionStats } from "@/types/lesson";

export default function TutorAnalyticsPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [hours, setHours] = useState<TutorHoursReport | null>(null);
  const [sessionStats, setSessionStats] = useState<TutorSessionStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      // Asked for together: these do not depend on one another.
      const hoursRead = GetMyTutorHoursAction();
      const statsRead = GetMySessionStatsAction();
      const [coursesRes] = await GetMyCoursesAction();
      const [hoursRes] = await hoursRead;
      const [statsRes] = await statsRead;
      // Excludes bookkeeping courses (1:1 tutoring assignments - see
      // Course.isBookkeeping) - this list is "courses you built", not every
      // Course document you happen to be attached to.
      setCourses((coursesRes?.data ?? []).filter((c) => !c.isBookkeeping));
      setHours(hoursRes?.data ?? null);
      setSessionStats(statsRes?.data ?? null);
      setIsLoading(false);
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      <TutorsCard />

      <div className="bg-white rounded-2xl shadow p-6">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-5 h-5 text-blue-500" />
          <h2 className="text-lg font-semibold">Clocked Hours</h2>
        </div>
        {isLoading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : !hours || hours.byCourse.length === 0 ? (
          <p className="text-sm text-gray-500">No clocked sessions yet.</p>
        ) : (
          <>
            <p className="text-2xl font-semibold text-gray-800 mb-3">{hours.totalHours} hrs total</p>
            <div className="space-y-2">
              {hours.byCourse.map((c) => (
                <div key={c.courseId} className="flex justify-between gap-2 text-sm">
                  <span className="min-w-0 text-gray-600">{c.courseTitle}</span>
                  <span className="shrink-0 whitespace-nowrap font-medium">{c.hours} hrs</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow p-6">
        <div className="flex items-center gap-2 mb-4">
          <CalendarX className="w-5 h-5 text-blue-500" />
          <h2 className="text-lg font-semibold">Session Stats</h2>
        </div>
        {isLoading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : !sessionStats || sessionStats.completed + sessionStats.cancelled + sessionStats.scheduled === 0 ? (
          <p className="text-sm text-gray-500">No sessions yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-2xl font-semibold text-gray-800">{sessionStats.completed}</p>
              <p className="text-sm text-gray-500">Completed</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-800">{sessionStats.cancelled}</p>
              <p className="text-sm text-gray-500">Cancelled</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-800">{sessionStats.scheduled}</p>
              <p className="text-sm text-gray-500">Upcoming</p>
            </div>
            <div>
              <p className={`text-2xl font-semibold ${sessionStats.cancellationRate > 15 ? "text-red-600" : "text-gray-800"}`}>
                {sessionStats.cancellationRate}%
              </p>
              <p className="flex items-center gap-1 text-sm text-gray-500">
                {sessionStats.cancellationRate > 15 && <AlertTriangle className="size-3.5 shrink-0 text-red-600" aria-hidden="true" />}
                {sessionStats.cancellationRate > 15 ? "High cancellation rate" : "Cancellation rate"}
              </p>
            </div>
          </div>
        )}
      </div>

      <RevenueChart />

      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Your Courses</h2>
        {isLoading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : courses.length === 0 ? (
          <p className="text-sm text-gray-500">You haven&apos;t created any courses yet.</p>
        ) : (
          <div className="divide-y">
            {courses.map((course) => (
              <div
                key={course.id}
                className="flex items-center justify-between flex-wrap gap-2 py-3 cursor-pointer hover:bg-gray-50 -mx-2 px-2 rounded"
                onClick={() => router.push(`/lms-home/tutor/courses/${course.id}`)}
              >
                <div>
                  <p className="font-medium text-gray-800">{course.title}</p>
                  <p className="text-sm text-gray-500">{course.category}</p>
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full font-medium ${
                    course.status === CourseStatus.PUBLISHED
                      ? "bg-green-100 text-green-700"
                      : course.status === CourseStatus.DRAFT
                      ? "bg-gray-100 text-gray-600"
                      : "bg-red-100 text-red-600"
                  } whitespace-nowrap shrink-0`}
                >
                  {course.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
