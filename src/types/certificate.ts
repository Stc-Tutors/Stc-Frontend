export interface Certificate {
  id: string;
  code: string;
  courseEnrollment: string;
  course: string;
  student: string;
  learnerName: string;
  title: string;
  serviceName?: string;
  completedOn: string;
  tutorName?: string;
  organizationName?: string;
  live?: boolean;
  revokedAt?: string;
  revokeReason?: string;
  createdAt: string;
}

export interface IssuableCertificateRow {
  courseEnrollmentId: string;
  courseId: string;
  courseTitle: string;
  serviceName?: string;
  learnerName: string;
  status: string;
  progressPercent: number;
  enrolledAt: string;
  certificate: { id: string; code: string; completedOn: string } | null;
}

export interface CertificateCheck {
  code: string;
  valid: boolean;
  learnerName: string;
  title: string;
  serviceName?: string;
  completedOn: string;
  issuedOn: string;
  organizationName?: string;
  withdrawnOn?: string;
}
