"use client";
import { GraduationCap } from "lucide-react";
import Image from 'next/image';
import { FaStar } from 'react-icons/fa';
import { Course, CourseTutor } from '@/types/course';
import { LocalFirstPrice } from "@/components/local-price-note";

interface CourseCardProps {
  course: Course;
  onClick?: () => void;
}

const CourseCard = ({ course, onClick }: CourseCardProps) => {
  const tutor = course.tutor as CourseTutor;
  const tutorName = typeof course.tutor === "string" ? "" : `${tutor?.firstName ?? ""} ${tutor?.lastName ?? ""}`.trim();

  return (
    <div
      className="rounded-md shadow-sm w-full max-w-sm bg-white cursor-pointer hover:shadow-md transition"
      onClick={onClick}
    >
      <div className="relative">
        <Image
          src={course.coverImageUrl || "/image/courses/default-cover.jpg"}
          width={400}
          height={200}
          alt="Course thumbnail"
          className="rounded-t-md object-cover h-40 w-full"
        />
        <div className="absolute top-2 right-2 bg-white text-yellow-500 px-2 py-1 rounded text-sm flex items-center">
          <FaStar size={12} className="mr-1" />
          {course.category}
        </div>
      </div>
      <div className="p-4 space-y-2">
        <span className="text-xs text-blue-600 font-semibold uppercase">{course.category}</span>
        <h2 className="font-medium text-gray-800">{course.title}</h2>
        <div className="flex items-center justify-between flex-wrap gap-2 text-sm text-gray-600">
          {tutorName && (
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="size-4 shrink-0 text-blue-600" aria-hidden="true" /> {tutorName}
            </span>
          )}
          <span>{course.language}</span>
        </div>
        <div className="text-green-600 text-sm font-medium">
          <LocalFirstPrice amount={Number(course.price)} currency={course.currency}>{course.currency} {course.price}</LocalFirstPrice>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
