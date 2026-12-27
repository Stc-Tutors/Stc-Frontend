"use client";

import { useEffect, useState } from "react";
import { Circle } from "rc-progress";
import { GetNotificationsAction } from "@/reads/notification";
import { Course } from "@/types/course";
import { GetEnrollmentsCached, GetStudentCoursesCached } from "@/lib/cached-reads";

const LEGEND_COLORS = ["bg-blue-500", "bg-amber-500", "bg-cyan-500", "bg-green-500", "bg-gray-400"];

export default function LessonProgress() {
  const [progress, setProgress] = useState(0);
  const [courseNames, setCourseNames] = useState<string[]>([]);
  const [announcements, setAnnouncements] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const load = async () => {
      // Asked for together: these do not depend on one another.
      const notificationsRead = GetNotificationsAction();
      const [enrollmentsRes] = await GetEnrollmentsCached();
      const studentId = enrollmentsRes?.data?.[0]?.id;

      if (studentId) {
        const [courseEnrollmentsRes] = await GetStudentCoursesCached(studentId);
        const enrollments = courseEnrollmentsRes?.data ?? [];
        if (enrollments.length > 0) {
          const avg = Math.round(
            enrollments.reduce((sum, e) => sum + e.progressPercent, 0) / enrollments.length
          );
          setProgress(avg);
        }
        setCourseNames(
          enrollments
            .filter((e) => typeof e.course !== "string")
            .map((e) => (e.course as Course).title)
            .slice(0, 3)
        );
      }

      const [notificationsRes] = await notificationsRead;
      setAnnouncements((notificationsRes?.data ?? []).slice(0, 5).map((n) => n.body));

      setIsLoading(false);
    };
    load();
  }, []);

  const visibleAnnouncements = expanded ? announcements : announcements.slice(0, 1);

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm space-y-4">
      {/* Title */}
      <div>
        <h3 className="font-semibold text-gray-800">Lesson</h3>
        <p className="text-sm text-gray-500">This Semester</p>
      </div>

      {/* Donut Progress */}
      <div className="flex justify-center items-center">
        <div className="relative w-[120px] h-[120px]">
          <Circle
            percent={progress}
            strokeWidth={8}
            trailWidth={8}
            strokeColor="var(--chart-1)"
            trailColor="var(--border)"
          />
          <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-gray-800">
            {progress}%
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-4 text-sm flex-wrap">
        {courseNames.length === 0 ? (
          <span className="text-gray-500 text-xs">No enrolled courses yet</span>
        ) : (
          courseNames.map((name, i) => (
            <div key={name} className="flex items-center gap-1 text-gray-700">
              <span className={`w-3 h-3 rounded-full inline-block ${LEGEND_COLORS[i % LEGEND_COLORS.length]}`}></span> {name}
            </div>
          ))
        )}
      </div>

      {/* Announcement */}
      <div className="border-t pt-3 mt-2">
        <div className="flex justify-between flex-wrap gap-2 items-center mb-2">
          <h4 className="font-semibold text-gray-800 text-sm">Announcement</h4>
          {announcements.length > 1 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-sm text-blue-500 hover:underline"
            >
              {expanded ? "Hide" : "View all"}
            </button>
          )}
        </div>
        <ul className="space-y-1 text-sm text-gray-600">
          {isLoading ? (
            <li className="text-gray-500">Loading...</li>
          ) : visibleAnnouncements.length === 0 ? (
            <li className="text-gray-500">No announcements yet.</li>
          ) : (
            visibleAnnouncements.map((item, i) => (
              <li key={i} className="border-b pb-1 last:border-none">{item}</li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
