"use client";

import { useEffect, useState } from "react";
import { formatDate } from "@/lib/datetime";
import InlineLoader from "@/components/shared/InlineLoader";
import { Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { GetUserProfileAction } from "@/reads/user";
import { GetTutorProfileAction } from "@/reads/tutor-profile";
import { GetTutorRatingSummaryAction, GetTutorReviewsAction } from "@/reads/session-feedback";
import { User, UserRole } from "@/types/user";
import { TutorProfile } from "@/types/tutor-profile";
import { SessionFeedback, TutorRatingSummary } from "@/types/session-feedback";
import { CLASS_FORMAT_LABELS } from "@/types/tutor-application";
import { ReportDialog } from "@/components/moderation/report-dialog";
import { ReportedEntityType } from "@/types/moderation";
import ResourcePreviewDialog from "@/components/resources/ResourcePreviewDialog";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`w-4 h-4 ${i <= Math.round(rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`} />
      ))}
    </div>
  );
}

export default function ViewProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [tutorProfile, setTutorProfile] = useState<TutorProfile | null>(null);
  const [ratingSummary, setRatingSummary] = useState<TutorRatingSummary | null>(null);
  const [reviews, setReviews] = useState<SessionFeedback[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isForbidden, setIsForbidden] = useState(false);
  const [preview, setPreview] = useState<{ title: string; url: string } | null>(null);

  useEffect(() => {
    const load = async () => {
      const [res, error] = await GetUserProfileAction(userId);
      if (res?.data) {
        setUser(res.data);
        if (res.data.role === UserRole.TUTOR) {
          // Independent of each other - fetched in parallel instead of one
          // round trip after another.
          const [[tutorRes], [summaryRes], [reviewsRes]] = await Promise.all([
            GetTutorProfileAction(userId),
            GetTutorRatingSummaryAction(userId),
            GetTutorReviewsAction(userId),
          ]);
          setTutorProfile(tutorRes?.data ?? null);
          setRatingSummary(summaryRes?.data ?? null);
          setReviews(reviewsRes?.data ?? []);
        }
      } else if (error) {
        setIsForbidden(true);
      }
      setIsLoading(false);
    };
    load();
  }, [userId]);

  if (isLoading) return <InlineLoader label="Loading profile" />;

  if (isForbidden || !user) {
    return (
      <section className="bg-white rounded-2xl shadow p-6 max-w-2xl">
        <p className="text-sm text-gray-600">You don&apos;t have permission to view this profile.</p>
      </section>
    );
  }

  return (
    <section className="bg-white rounded-2xl shadow p-6 max-w-2xl">
      <div className="flex items-center gap-4 mb-6">
        <Avatar className="h-14 w-14">
          <AvatarImage src={user.avatarUrl} alt={user.firstName} />
          <AvatarFallback>{user.firstName?.[0]}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h1 className="font-bold text-xl">
            {user.firstName} {user.lastName}
          </h1>
          <p className="text-gray-500 text-sm">{user.role}</p>
          {ratingSummary && ratingSummary.totalRatings > 0 && (
            <div className="flex items-center gap-2 mt-1">
              <StarRating rating={ratingSummary.averageRating} />
              <span className="text-sm text-gray-600">
                {ratingSummary.averageRating.toFixed(1)} ({ratingSummary.totalRatings} rating
                {ratingSummary.totalRatings === 1 ? "" : "s"})
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Contact details are only present in the API response for the profile
          owner or platform staff - the backend omits them otherwise, so
          there's nothing to conditionally hide here. */}
      {(user.email || user.phone) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {user.email && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">Email</p>
              <p className="text-sm text-gray-900">{user.email}</p>
            </div>
          )}
          {user.phone && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">Phone</p>
              <p className="text-sm text-gray-900">{user.phone}</p>
            </div>
          )}
        </div>
      )}

      {tutorProfile && (
        <div className="space-y-4 border-t pt-4">
          {tutorProfile.bio && <p className="text-sm text-gray-700">{tutorProfile.bio}</p>}
          {tutorProfile.teachingCombinations.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">What I teach</p>
              <ul className="text-sm text-gray-900 space-y-1">
                {tutorProfile.teachingCombinations.map((c, i) => (
                  <li key={i}>
                    {c.country} · {c.curriculum} · {c.gradeLevel}: {c.subjectsTaught.join(", ")}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {tutorProfile.yearsOfExperience != null && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">Experience</p>
              <p className="text-sm text-gray-900">{tutorProfile.yearsOfExperience} years</p>
            </div>
          )}
          {tutorProfile.otherCertifications && tutorProfile.otherCertifications.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">Certifications</p>
              <p className="text-sm text-gray-900">
                {tutorProfile.otherCertifications.join(", ")}
              </p>
            </div>
          )}
          {tutorProfile.preferredLanguages && tutorProfile.preferredLanguages.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">Languages</p>
              <p className="text-sm text-gray-900">{tutorProfile.preferredLanguages.join(", ")}</p>
            </div>
          )}
          {tutorProfile.availability.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">Availability</p>
              <ul className="text-sm text-gray-900 space-y-1">
                {tutorProfile.availability.map((a, i) => (
                  <li key={i}>
                    {a.dayOfWeek}: {a.startTime} - {a.endTime}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {tutorProfile.preferredClassFormat && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">Preferred class format</p>
              <p className="text-sm text-gray-900">{CLASS_FORMAT_LABELS[tutorProfile.preferredClassFormat]}</p>
            </div>
          )}

          {tutorProfile.education.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">Educational Background</p>
              <ul className="text-sm text-gray-900 space-y-1">
                {tutorProfile.education.map((entry, i) => (
                  <li key={i}>
                    {entry.degree}
                    {entry.institution ? ` — ${entry.institution}` : ""}
                    {entry.year ? ` (${entry.year})` : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Staff-tier fields (documents, payout details, DOB, technical
              readiness) - present in the API response only for platform
              staff or an HOD scoped to this tutor (see stcbe's
              TutorProfileService.getForTutor); absent entirely from a public
              profile view, so nothing to conditionally hide here either. */}
          {(tutorProfile.govIdFile ||
            tutorProfile.cvFile ||
            tutorProfile.supportingDocumentsFile ||
            (tutorProfile.certificationProofs && tutorProfile.certificationProofs.length > 0) ||
            tutorProfile.dateOfBirth ||
            tutorProfile.countryOfResidence ||
            tutorProfile.payoutMethod ||
            tutorProfile.maxWeeklyHours ||
            tutorProfile.internetSpeed ||
            (tutorProfile.devices && tutorProfile.devices.length > 0) ||
            (tutorProfile.toolProficiency && tutorProfile.toolProficiency.length > 0)) && (
            <div className="space-y-3 border-t pt-4">
              <p className="text-sm font-semibold text-gray-800">Staff-only details</p>

              {(tutorProfile.dateOfBirth || tutorProfile.countryOfResidence) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tutorProfile.dateOfBirth && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Date of birth</p>
                      <p className="text-sm text-gray-900">{formatDate(tutorProfile.dateOfBirth)}</p>
                    </div>
                  )}
                  {tutorProfile.countryOfResidence && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Country of residence</p>
                      <p className="text-sm text-gray-900">{tutorProfile.countryOfResidence}</p>
                    </div>
                  )}
                </div>
              )}

              {(tutorProfile.govIdFile || tutorProfile.cvFile || tutorProfile.supportingDocumentsFile ||
                (tutorProfile.certificationProofs && tutorProfile.certificationProofs.length > 0)) && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Documents</p>
                  <ul className="text-sm space-y-1">
                    {tutorProfile.govIdFile && (
                      <li>
                        <button
                          onClick={() => setPreview({ title: "Government ID", url: tutorProfile.govIdFile!.url })}
                          className="text-blue-600 hover:underline whitespace-nowrap"
                        >
                          Government ID
                        </button>
                      </li>
                    )}
                    {tutorProfile.cvFile && (
                      <li>
                        <button
                          onClick={() => setPreview({ title: "CV/Resume", url: tutorProfile.cvFile!.url })}
                          className="text-blue-600 hover:underline"
                        >
                          CV/Resume
                        </button>
                      </li>
                    )}
                    {tutorProfile.supportingDocumentsFile && (
                      <li>
                        <button
                          onClick={() =>
                            setPreview({ title: "Supporting Documents", url: tutorProfile.supportingDocumentsFile!.url })
                          }
                          className="text-blue-600 hover:underline whitespace-nowrap"
                        >
                          Supporting Documents
                        </button>
                      </li>
                    )}
                    {(tutorProfile.certificationProofs ?? []).map((proof, i) => (
                      <li key={i}>
                        <button
                          onClick={() => setPreview({ title: `${proof.certification} (proof)`, url: proof.file.url })}
                          className="text-blue-600 hover:underline"
                        >
                          {proof.certification} (proof)
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {tutorProfile.payoutMethod && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Payout details</p>
                  <p className="text-sm text-gray-900">
                    {tutorProfile.payoutMethod}
                    {tutorProfile.bankName ? ` · ${tutorProfile.bankName}` : ""}
                    {tutorProfile.accountNumber ? ` · ${tutorProfile.accountNumber}` : ""}
                    {tutorProfile.accountName ? ` (${tutorProfile.accountName})` : ""}
                  </p>
                </div>
              )}

              {(tutorProfile.maxWeeklyHours || tutorProfile.internetSpeed ||
                (tutorProfile.devices && tutorProfile.devices.length > 0) ||
                (tutorProfile.toolProficiency && tutorProfile.toolProficiency.length > 0)) && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Technical readiness</p>
                  <ul className="text-sm text-gray-900 space-y-1">
                    {tutorProfile.maxWeeklyHours && <li>Max weekly hours: {tutorProfile.maxWeeklyHours}</li>}
                    {tutorProfile.internetSpeed && <li>Internet speed: {tutorProfile.internetSpeed}</li>}
                    {tutorProfile.devices && tutorProfile.devices.length > 0 && (
                      <li>Devices: {tutorProfile.devices.join(", ")}</li>
                    )}
                    {tutorProfile.toolProficiency && tutorProfile.toolProficiency.length > 0 && (
                      <li>Tools: {tutorProfile.toolProficiency.join(", ")}</li>
                    )}
                    {tutorProfile.hasQuietEnvironment !== undefined && (
                      <li>Quiet environment: {tutorProfile.hasQuietEnvironment ? "Yes" : "No"}</li>
                    )}
                    {tutorProfile.hasPeripherals !== undefined && (
                      <li>Has peripherals: {tutorProfile.hasPeripherals ? "Yes" : "No"}</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}

          {reviews.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Reviews</p>
              <ul className="space-y-3">
                {reviews.map((review) => {
                  const reviewer = typeof review.student === "string" ? "A student" : (review.student?.fullName ?? "Removed student");
                  return (
                    <li key={review.id} className="border rounded-md p-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="text-sm font-medium text-gray-800">{reviewer}</span>
                        <StarRating rating={review.rating} />
                      </div>
                      {review.comment && <p className="text-sm text-gray-600 mt-1">{review.comment}</p>}
                      <ReportDialog entityType={ReportedEntityType.SESSION_FEEDBACK} entityId={review.id} className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 mt-1" />
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      {preview && (
        <ResourcePreviewDialog open={!!preview} onOpenChange={(open) => !open && setPreview(null)} title={preview.title} url={preview.url} />
      )}
    </section>
  );
}
