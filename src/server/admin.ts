"use server";

import fetchAPI, { type ApiResponse } from "@/lib/fetch";
import { User, UserRole, UserStatus } from "@/types/user";
import { Student } from "@/types/student";

export async function CreateUserAction(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;
}): Promise<[ApiResponse<User> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/users",
    request: {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<User>) : null;
  return [resData, error];
}

export async function UpdateUserStatusAction(
  id: string,
  status: UserStatus
): Promise<[ApiResponse<User> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/users/${id}/status`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<User>) : null;
  return [resData, error];
}

export async function UpdateUserRoleAction(
  id: string,
  role: UserRole
): Promise<[ApiResponse<User> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/users/${id}/role`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<User>) : null;
  return [resData, error];
}

export async function LinkEnrollmentAction(
  id: string,
  data: { parentUserId?: string | null; studentUserId?: string | null }
): Promise<[ApiResponse<null> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/enrollments/${id}/link`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<null>) : null;
  return [resData, error];
}

export async function UpdateEnrollmentStatusAction(
  id: string,
  status: string
): Promise<[ApiResponse<null> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/enrollments/${id}/status`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<null>) : null;
  return [resData, error];
}

export async function CreateEnrollmentByAdminAction(data: {
  fullName: string;
  parentUserId?: string;
  studentUserId?: string;
  dateOfBirth?: string;
  gender?: string;
  countryOfResidence?: string;
  primaryLanguage?: string;
  grade?: string;
  admissionDate?: string;
  photoUrl?: string;
  parentOccupation?: string;
  parentPhone?: string;
}): Promise<[ApiResponse<Student> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: "/enrollments/admin",
    request: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Student>) : null;
  return [resData, error];
}

export async function SuspendStudentAction(
  id: string,
  reason: string,
  durationDays?: number
): Promise<[ApiResponse<Student> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/enrollments/${id}/suspend`,
    request: {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason, durationDays }),
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Student>) : null;
  return [resData, error];
}

export async function ReactivateStudentAction(id: string): Promise<[ApiResponse<Student> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/enrollments/${id}/reactivate`,
    request: { method: "PATCH", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Student>) : null;
  return [resData, error];
}

export async function RemoveStudentAction(id: string): Promise<[ApiResponse<Student> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/enrollments/${id}/remove`,
    request: { method: "PATCH", headers: { "Content-Type": "application/json" } },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Student>) : null;
  return [resData, error];
}

export async function UpdateStudentAdminProfileAction(
  id: string,
  data: {
    grade?: string;
    admissionDate?: string;
    photoUrl?: string;
    studentIdCode?: string;
    nationality?: string;
    parentOccupation?: string;
    countryOfResidence?: string;
    primaryLanguage?: string;
    dateOfBirth?: string;
    gender?: string;
  }
): Promise<[ApiResponse<Student> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/enrollments/${id}/admin-profile`,
    request: { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) },
  });

  const resData = res ? ((await res.json()) as ApiResponse<Student>) : null;
  return [resData, error];
}

export async function DeleteCourseAction(id: string): Promise<[ApiResponse<null> | null, string | null]> {
  const [res, error] = await fetchAPI({
    url: `/courses/${id}`,
    request: {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    },
  });

  const resData = res ? ((await res.json()) as ApiResponse<null>) : null;
  return [resData, error];
}

export interface CampaignLead {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  campaignSlug: string | null;
  signedUpAt: string;
  startedPayment: boolean;
}
