"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { Course, CreateCoursePayload, UpdateCoursePayload } from "@/types/course";

export async function CreateCourseAction(
  data: CreateCoursePayload
): Promise<[ApiResponse<Course> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/courses",
    request: {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Course>) : null;
  return [resData, error];
}

export async function UpdateCourseAction(
  id: string,
  data: UpdateCoursePayload
): Promise<[ApiResponse<Course> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/courses/${id}`,
    request: {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Course>) : null;
  return [resData, error];
}

export async function PublishCourseAction(id: string): Promise<[ApiResponse<Course> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/courses/${id}/publish`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Course>) : null;
  return [resData, error];
}

export async function ArchiveCourseAction(id: string): Promise<[ApiResponse<Course> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/courses/${id}/archive`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Course>) : null;
  return [resData, error];
}
