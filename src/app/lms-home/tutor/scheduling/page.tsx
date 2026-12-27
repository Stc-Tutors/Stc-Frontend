"use client";

import { Fragment, useEffect, useState } from "react";
import { ArrowLeft, CalendarSync } from "lucide-react";
import { useRouter } from "next/navigation";
import JoinClassLink from "@/components/classroom/JoinClassLink";
import TutorsCard from "@/components/tutorDashboard/TutorsCard";
import { GetMyCoursesAction, GetCourseStudentsAction } from "@/reads/course";
import { RescheduleLessonAction } from "@/server/lesson";
import { GetCourseLessonsAction, GetRescheduleSurchargeSettingsAction, GetRescheduleNoticeSettingsAction } from "@/reads/lesson";
import { Course } from "@/types/course";
import { Student } from "@/types/student";
import { Lesson, LessonStatus, RescheduleSurchargeSettings, RescheduleSurchargeType } from "@/types/lesson";
import { ScheduleViewControls, useScheduleView } from "@/components/schedule-view-controls";
import { formatScheduleDateTime } from "@/lib/datetime";
import { isInsideTutorRescheduleGate, isInsideTutorRescheduleHardFloor, DEFAULT_TUTOR_NOTICE_HOURS } from "@/lib/schedule-gate";
import { currentTime } from "@/lib/clock";

interface Row {
  lesson: Lesson;
  course: Course;
}

export default function TutorSchedulePage() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([]);
  const { view, setView, visible: visibleRows, counts } = useScheduleView(rows, (r) => r.lesson);
  // Which student(s) each course belongs to - "Course" is reused across every one-on-one student this tutor
  // teaches the same subject (see stcbe's resolveCourseForTutorSubject), so a bare course/lesson title alone
  // doesn't say whose class it is. Keyed by course id; a course with more than one enrolled student (a shared
  // one-on-one course, or a group class) lists all of them, since a single lesson slot can't be attributed to
  // just one without the backend recording that per lesson.
  const [studentsByCourse, setStudentsByCourse] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [rescheduleLessonId, setRescheduleLessonId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState("");
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [surchargeSettings, setSurchargeSettings] = useState<RescheduleSurchargeSettings | null>(null);
  const [tutorNoticeHours, setTutorNoticeHours] = useState(DEFAULT_TUTOR_NOTICE_HOURS);
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    const [coursesRes] = await GetMyCoursesAction();
    const courses = coursesRes?.data ?? [];

    const [lessonLists, studentLists] = await Promise.all([
      Promise.all(courses.map((c) => GetCourseLessonsAction(c.id))),
      Promise.all(courses.map((c) => GetCourseStudentsAction(c.id))),
    ]);

    const allRows: Row[] = [];
    lessonLists.forEach(([res], i) => {
      (res?.data ?? []).forEach((lesson) => allRows.push({ lesson, course: courses[i] }));
    });

    const byCourse: Record<string, string> = {};
    studentLists.forEach(([res], i) => {
      const names = (res?.data ?? [])
        .map((e) => (typeof e.student === "string" ? null : (e.student as Student).fullName))
        .filter((n): n is string => !!n);
      byCourse[courses[i].id] = names.length > 0 ? names.join(", ") : "-";
    });
    setStudentsByCourse(byCourse);

    allRows.sort((a, b) => new Date(a.lesson.scheduledDate).getTime() - new Date(b.lesson.scheduledDate).getTime());
    setRows(allRows);
    setIsLoading(false);
  };

  useEffect(() => {
    queueMicrotask(() => {
      load();
      GetRescheduleSurchargeSettingsAction().then(([res]) => setSurchargeSettings(res?.data ?? null));
      GetRescheduleNoticeSettingsAction().then(([res]) => {
        if (res?.data) setTutorNoticeHours(res.data.tutorNoticeHours);
      });
    });
  }, []);

  const handleBack = () => {
    router.push(`/lms-home/tutor/dashboard`);
  };

  const handleReschedule = async (lessonId: string, scheduledDate: string) => {
    if (!newDate) {
      setMessage("Pick a new date and time first");
      return;
    }
    if (!rescheduleReason.trim()) {
      setMessage("A reason is required - it's what the admin/parent use to decide whether to grant it");
      return;
    }
    if (isInsideTutorRescheduleHardFloor(scheduledDate)) {
      setMessage("Reschedule requests can't be made inside 2 hours of the class");
      return;
    }
    const [, error] = await RescheduleLessonAction(lessonId, new Date(newDate).toISOString(), rescheduleReason);
    setMessage(error || "Reschedule request sent to admin - the parent will need to confirm the new time");
    if (!error) {
      setRescheduleLessonId(null);
      setNewDate("");
      setRescheduleReason("");
      load();
    }
  };

  const surchargePreview = (settings: RescheduleSurchargeSettings) =>
    settings.type === RescheduleSurchargeType.FLAT
      ? `${settings.flatAmount} ${settings.currency} late-notice surcharge`
      : `${settings.percentage}% late-notice surcharge`;

  return (
    <div className="space-y-6">
      <button
        onClick={handleBack}
        className="flex items-center text-1xl-gray-700 mb-4 cursor-pointer hover:text-blue-500">
          <ArrowLeft className="w-4 h-4 mr-2" />
          <span className="text-1xl font-bold">BACK</span>
      </button>

      <div className="flex items-center gap-3">
        <CalendarSync className="text-blue-500" />
        <h1 className="text-lg font-semibold text-gray-800">Schedule</h1>
      </div>

      <TutorsCard />

      <div className="bg-white p-4 rounded-lg shadow-sm">
        <h3 className="font-semibold text-gray-800 mb-4">Your Lessons</h3>
        <p className="text-xs text-gray-500 mb-3">
          You can only request a reschedule here - a class can&apos;t be cancelled by the tutor directly. Contact an
          admin if you truly can&apos;t teach it.
        </p>
        {message && <p className="text-sm text-blue-600 mb-3">{message}</p>}
        {!isLoading && rows.length > 0 && <ScheduleViewControls view={view} onChange={setView} counts={counts} />}

        {isLoading ? (
          <p className="text-sm text-gray-500 py-4">Loading your schedule...</p>
        ) : visibleRows.length === 0 ? (
          <p className="text-sm text-gray-500 py-4">
            {rows.length === 0
              ? "No lessons scheduled yet. Once students enroll in your courses and you schedule lessons, they will show up here."
              : view === "upcoming"
                ? "No upcoming lessons. Check the Past tab."
                : "No lessons to show here."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-gray-500 border-b">
                <tr>
                  <th className="py-2 text-left">Course</th>
                  <th className="py-2 text-left">Student</th>
                  <th className="py-2 text-left">Lesson</th>
                  <th className="py-2 text-left">Date</th>
                  <th className="py-2 text-left">Status</th>
                  <th className="py-2 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map(({ lesson, course }) => (
                  <Fragment key={lesson.id}>
                    <tr className="border-b">
                      <td className="py-3">{course.title}</td>
                      <td className="py-3">{studentsByCourse[course.id] ?? "-"}</td>
                      <td className="py-3">{lesson.title}</td>
                      <td className="py-3">{formatScheduleDateTime(lesson.scheduledDate)}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            lesson.status === LessonStatus.COMPLETED
                              ? "bg-green-100 text-green-600"
                              : lesson.status === LessonStatus.CANCELLED
                              ? "bg-red-100 text-red-600"
                              : "bg-blue-100 text-blue-700"
                          } whitespace-nowrap shrink-0`}
                        >
                          {lesson.status}
                        </span>
                      </td>
                      <td className="py-3 space-x-3">
                        {lesson.status === LessonStatus.SCHEDULED && (
                          <JoinClassLink
                            lessonId={lesson.id}
                            scheduledDate={lesson.scheduledDate}
                            durationMinutes={lesson.durationMinutes}
                            className="text-green-600 hover:underline font-medium"
                            label="Start Class"
                          />
                        )}
                        <button
                          className="text-blue-600 hover:underline whitespace-nowrap"
                          onClick={() => router.push(`/lms-home/tutor/courses/${course.id}`)}
                        >
                          View Course
                        </button>
                        {lesson.status === LessonStatus.SCHEDULED && (
                          <button
                            className="text-gray-600 hover:underline whitespace-nowrap"
                            onClick={() => setRescheduleLessonId(rescheduleLessonId === lesson.id ? null : lesson.id)}
                          >
                            Reschedule
                          </button>
                        )}
                      </td>
                    </tr>
                    {rescheduleLessonId === lesson.id && (
                      <tr className="border-b bg-gray-50">
                        <td colSpan={5} className="py-3 px-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="datetime-local"
                              value={newDate}
                              onChange={(e) => setNewDate(e.target.value)}
                              className="border rounded-md px-2 py-1 text-sm"
                            />
                            <input
                              type="text"
                              placeholder="Reason (required)"
                              value={rescheduleReason}
                              onChange={(e) => setRescheduleReason(e.target.value)}
                              className="border rounded-md px-2 py-1 text-sm flex-1 min-w-[12rem]"
                              disabled={isInsideTutorRescheduleHardFloor(lesson.scheduledDate)}
                            />
                            <button
                              onClick={() => handleReschedule(lesson.id, lesson.scheduledDate)}
                              disabled={isInsideTutorRescheduleHardFloor(lesson.scheduledDate) || !rescheduleReason.trim()}
                              className="bg-blue-600 text-white rounded-md px-3 py-1.5 text-xs hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
                            >
                              Request reschedule
                            </button>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {isInsideTutorRescheduleHardFloor(lesson.scheduledDate)
                              ? "This class starts within 2 hours - reschedule requests can't be made this close to the class."
                              : "Sent to admin for review, then to the parent to confirm - it only applies once the parent agrees."}
                          </p>
                          {!isInsideTutorRescheduleHardFloor(lesson.scheduledDate) &&
                            isInsideTutorRescheduleGate(lesson.scheduledDate, currentTime(), tutorNoticeHours) &&
                            surchargeSettings && (
                              <p className="text-xs text-amber-700 mt-1">
                                This is inside {tutorNoticeHours} hours&apos; notice - a {surchargePreview(surchargeSettings)} applies if
                                this reschedule is confirmed (admin can adjust it on review).
                              </p>
                            )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
