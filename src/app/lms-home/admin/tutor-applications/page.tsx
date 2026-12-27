"use client";

import { useEffect, useState } from "react";
import { formatDate } from "@/lib/datetime";
import { useRouter } from "next/navigation";
import { ApproveTutorApplicationAction, RejectTutorApplicationAction, RequestMoreInfoAction } from "@/server/tutor-application";
import { GetTutorApplicationsAction } from "@/reads/tutor-application";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TutorApplication, TutorApplicationApplicant, TutorApplicationStatus } from "@/types/tutor-application";
import { useUser } from "@/contexts/user-context";
import { AdminPermission } from "@/types/admin-permission";
import { HodPermission } from "@/types/hod";
import { FLAGGABLE_FIELDS } from "@/lib/tutor-application-fields";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ConfirmVettingAction, RequestVettingChangesAction } from "@/server/admin-review";
import FullApplicationDetails from "@/components/tutor-applications/full-application-details";
import ResourcePreviewDialog from "@/components/resources/ResourcePreviewDialog";
import { referenceState } from "@/lib/tutor-references";
import { TutorFilterBar, emptyTutorFilters, tutorFiltersToParams, type TutorFilterValues } from "@/components/tutor-filters/tutor-filter-bar";

export default function TutorApplicationsPage() {
  const router = useRouter();
  const { hasPermission, hasHodPermission } = useUser();
  // HOD status is additive (see stcbe's HodService.assign) - either grant
  // is sufficient, so an Admin/Tutor who also holds a REVIEW_TUTOR_APPLICATIONS
  // hodScope can review even without the separate AdminPermission.
  const canReview = hasPermission(AdminPermission.REVIEW_TUTOR_APPLICATIONS) || hasHodPermission(HodPermission.REVIEW_TUTOR_APPLICATIONS);
  const [applications, setApplications] = useState<TutorApplication[]>([]);
  const [status, setStatus] = useState<TutorApplicationStatus>(TutorApplicationStatus.PENDING);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [moreInfoOpenFor, setMoreInfoOpenFor] = useState<string | null>(null);
  const [moreInfoFields, setMoreInfoFields] = useState<Record<string, string[]>>({});
  const [preview, setPreview] = useState<{ title: string; url: string } | null>(null);
  const [moreInfoNotes, setMoreInfoNotes] = useState<Record<string, string>>({});
  const [expandedFor, setExpandedFor] = useState<string | null>(null);
  const [filters, setFilters] = useState<TutorFilterValues>(emptyTutorFilters());

  const load = async () => {
    setIsLoading(true);
    const [res] = await GetTutorApplicationsAction(status, tutorFiltersToParams(filters));
    setApplications(res?.data ?? []);
    setIsLoading(false);
  };

  useEffect(() => {
    queueMicrotask(() => {
      load();
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, filters]);

  const handleApprove = async (id: string) => {
    const target = applications.find((a) => a.id === id);
    if (target) {
    // An application can be approved while a referee is still silent - the tutor then has 7 days to get every reference in or their
    // dashboard locks. Make sure the reviewer knows that is what they are choosing.
    const waiting = [
      target.reference1Contact && !target.reference1Response ? target.reference1Name || "Reference 1" : null,
      target.reference2Contact && !target.reference2Response ? target.reference2Name || "Reference 2" : null,
    ].filter(Boolean);
    if (waiting.length > 0 && !window.confirm(`${waiting.join(" and ")} ${waiting.length === 1 ? "hasn't" : "haven't"} sent a reference yet.

You can still approve. The tutor then has 7 days to get every reference in, or their dashboard is locked until they do.

Approve anyway?`)) return;
    }
    const [, error] = await ApproveTutorApplicationAction(id);
    setMessage(error || "Application approved");
    load();
  };

  const handleReject = async (id: string) => {
    const [, error] = await RejectTutorApplicationAction(id, rejectReasons[id]);
    setMessage(error || "Application rejected");
    load();
  };

  const toggleMoreInfoField = (id: string, fieldId: string) => {
    setMoreInfoFields((prev) => {
      const current = prev[id] ?? [];
      return {
        ...prev,
        [id]: current.includes(fieldId) ? current.filter((f) => f !== fieldId) : [...current, fieldId],
      };
    });
  };

  const handleRequestMoreInfo = async (id: string) => {
    const flaggedFields = moreInfoFields[id] ?? [];
    const note = moreInfoNotes[id] ?? "";
    if (flaggedFields.length === 0) {
      setMessage("Select at least one field to flag");
      return;
    }
    if (!note.trim()) {
      setMessage("Add a note explaining what's needed");
      return;
    }
    const [, error] = await RequestMoreInfoAction(id, { flaggedFields, note });
    setMessage(error || "Applicant notified - they can log back in to update the flagged fields");
    if (!error) {
      setMoreInfoOpenFor(null);
      setMoreInfoFields((prev) => ({ ...prev, [id]: [] }));
      setMoreInfoNotes((prev) => ({ ...prev, [id]: "" }));
    }
    load();
  };

  return (
    <div className="bg-white shadow rounded-2xl p-6">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-6">
        <h1 className="text-2xl font-bold">Tutor Applications</h1>
        <select
          aria-label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as TutorApplicationStatus)}
          className="border rounded-md px-3 py-2 text-sm"
        >
          {/* DRAFT excluded - an in-progress wizard, not a reviewable
              application (see stcbe's TutorApplicationService.getApplication) -
              this page isn't built to render its half-completed shape
              (e.g. app.teachingCombinations.map below assumes a submitted app). */}
          {Object.values(TutorApplicationStatus)
            .filter((s) => s !== TutorApplicationStatus.DRAFT)
            .map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
        </select>
      </div>

      <TutorFilterBar value={filters} onChange={setFilters} showDates />

      {message && <p className="text-sm text-blue-600 mb-4">{message}</p>}

      {isLoading ? (
        <p className="text-sm text-gray-500 py-4">Loading...</p>
      ) : applications.length === 0 ? (
        <p className="text-sm text-gray-500 py-4">No {status.toLowerCase()} applications.</p>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const applicant = app.user as TutorApplicationApplicant;
            return (
              <div key={app.id} className="border rounded-lg p-4 space-y-2">
                <div className="flex justify-between flex-wrap gap-2 items-start">
                  <div className="flex items-center gap-3">
                    {typeof app.user !== "string" && (
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={applicant.avatarUrl} alt={applicant.firstName} />
                        <AvatarFallback>{applicant.firstName?.[0]}</AvatarFallback>
                      </Avatar>
                    )}
                    <div>
                      <button
                        onClick={() => typeof app.user !== "string" && router.push(`/lms-home/profile/${applicant.id}`)}
                        className="font-semibold text-gray-900 hover:text-blue-600 hover:underline text-left"
                        disabled={typeof app.user === "string"}
                      >
                        {typeof app.user === "string" ? app.user : `${applicant.firstName} ${applicant.lastName}`}
                      </button>
                      <p className="text-sm text-gray-500">
                        {typeof app.user === "string" ? "" : applicant.email || "Hidden"}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">{formatDate(app.createdAt)}</span>
                </div>

                <div className="text-sm text-gray-700 space-y-1">
                  <p>
                    <span className="font-medium">Subjects:</span>{" "}
                    {app.teachingCombinations.map((c, i) => (
                      <span key={i}>
                        {i > 0 && "; "}
                        {c.country} · {c.curriculum} · {c.gradeLevel}: {c.subjectsTaught.join(", ")}
                      </span>
                    ))}
                  </p>
                  <p>
                    <span className="font-medium">Experience:</span> {app.yearsOfExperience} years
                  </p>
                  <p>
                    <span className="font-medium">Qualifications:</span> {app.qualifications}
                  </p>
                  <p>
                    <span className="font-medium">Availability:</span> {app.availability}
                  </p>
                  {app.screeningAnswers && (
                    <p>
                      <span className="font-medium">Notes:</span> {app.screeningAnswers}
                    </p>
                  )}
                  {app.documentUrls.length > 0 && (
                    <p>
                      <span className="font-medium">Documents:</span>{" "}
                      {app.documentUrls.map((url, i) => (
                        <button
                          key={i}
                          onClick={() => setPreview({ title: `Doc ${i + 1}`, url })}
                          className="text-blue-600 hover:underline mr-2"
                        >
                          Doc {i + 1}
                        </button>
                      ))}
                    </p>
                  )}
                  {app.rejectionReason && (
                    <p className="text-red-600">
                      <span className="font-medium">Rejection reason:</span> {app.rejectionReason}
                    </p>
                  )}
                </div>

                <div>
                  <button
                    onClick={() => setExpandedFor((prev) => (prev === app.id ? null : app.id))}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    {expandedFor === app.id ? "Hide full application" : "View full application"}
                  </button>
                  {expandedFor === app.id && (
                    <div className="mt-2">
                      <FullApplicationDetails app={app} isReviewer />
                    </div>
                  )}
                </div>

                {app.status === TutorApplicationStatus.PENDING && canReview && (
                  <div className="flex gap-2 items-center pt-2 flex-wrap">
                    <button
                      onClick={() => handleApprove(app.id)}
                      className="bg-green-600 text-white rounded-md px-3 py-1.5 text-xs hover:bg-green-700 whitespace-nowrap"
                    >
                      Approve
                    </button>
                    <input
                      placeholder="Rejection reason (optional)"
                      value={rejectReasons[app.id] ?? ""}
                      onChange={(e) => setRejectReasons((prev) => ({ ...prev, [app.id]: e.target.value }))}
                      className="border rounded-md px-2 py-1.5 text-xs flex-1"
                    />
                    <button
                      onClick={() => handleReject(app.id)}
                      className="border border-red-300 text-red-600 rounded-md px-3 py-1.5 text-xs hover:bg-red-50 whitespace-nowrap"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => setMoreInfoOpenFor((prev) => (prev === app.id ? null : app.id))}
                      className="border border-orange-300 text-orange-700 rounded-md px-3 py-1.5 text-xs hover:bg-orange-50 whitespace-nowrap"
                    >
                      Request More Info
                    </button>
                  </div>
                )}

                {moreInfoOpenFor === app.id && (
                  <div className="border border-orange-200 bg-orange-50 rounded-lg p-3 mt-2 space-y-3">
                    <p className="text-xs font-medium text-orange-800">Which fields need fixing?</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5 max-h-48 overflow-y-auto">
                      {FLAGGABLE_FIELDS.map((field) => (
                        <label key={field.id} className="flex items-center gap-1.5 text-xs">
                          <Checkbox
                            checked={(moreInfoFields[app.id] ?? []).includes(field.id)}
                            onCheckedChange={() => toggleMoreInfoField(app.id, field.id)}
                          />
                          <span>
                            {field.label} <span className="text-gray-500">({field.stepTitle})</span>
                          </span>
                        </label>
                      ))}
                    </div>
                    <Textarea
                      placeholder="Explain what the tutor needs to fix or add..."
                      value={moreInfoNotes[app.id] ?? ""}
                      onChange={(e) => setMoreInfoNotes((prev) => ({ ...prev, [app.id]: e.target.value }))}
                      rows={2}
                      className="text-xs bg-white"
                    />
                    <Button size="sm" onClick={() => handleRequestMoreInfo(app.id)}>
                      Send to Applicant
                    </Button>
                  </div>
                )}

                {app.status === TutorApplicationStatus.NEEDS_MORE_INFO && (
                  <div className="text-xs text-orange-700 space-y-1">
                    {app.needsMoreInfoNote && <p>{app.needsMoreInfoNote}</p>}
                    {app.flaggedFields && app.flaggedFields.length > 0 && (
                      <p>Flagged: {app.flaggedFields.join(", ")}</p>
                    )}
                  </div>
                )}

                {app.status === TutorApplicationStatus.VETTING_SUBMITTED && canReview && (
                  <div className="space-y-2 rounded-md border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
                    <p>
                      This tutor has submitted the Vetting Questionnaire. Open <strong>full application</strong> above to read their answers, then confirm (this makes them
                      eligible for student allocation) or send it back with a note.
                    </p>
                    <div className="flex flex-wrap gap-2 flex-wrap">
                      <Button
                        size="sm"
                        onClick={async () => {
                          const [, error] = await ConfirmVettingAction(app.id);
                          setMessage(error || "Vetting confirmed - the tutor is now eligible for student allocation");
                          if (!error) load();
                        }}
                      >
                        Confirm vetting
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          const note = window.prompt("What should the tutor change?");
                          if (!note?.trim()) return;
                          const [, error] = await RequestVettingChangesAction(app.id, note.trim());
                          setMessage(error || "Sent back - the tutor has been asked to update their answers");
                          if (!error) load();
                        }}
                      >
                        Ask for changes
                      </Button>
                    </div>
                  </div>
                )}

                {app.status !== TutorApplicationStatus.PENDING && (
                  <span
                    className={`inline-block text-xs px-2 py-1 rounded-full font-medium ${
                      app.status === TutorApplicationStatus.APPROVED
                        ? "bg-green-100 text-green-700"
                        : app.status === TutorApplicationStatus.NEEDS_MORE_INFO
                          ? "bg-orange-100 text-orange-700"
                          : "bg-red-100 text-red-700"
                    } whitespace-nowrap shrink-0`}
                  >
                    {app.status}
                  </span>
                )}
                {(() => {
                  const refs = referenceState(app);
                  return refs ? (
                    <span
                      className={`ml-2 inline-block text-xs px-2 py-1 rounded-full font-medium ${
                        refs.tone === "danger" ? "bg-red-100 text-red-700" : refs.tone === "warn" ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-600"
                      } whitespace-nowrap shrink-0`}
                    >
                      {refs.label}
                    </span>
                  ) : null;
                })()}
              </div>
            );
          })}
        </div>
      )}

      {preview && (
        <ResourcePreviewDialog open={!!preview} onOpenChange={(open) => !open && setPreview(null)} title={preview.title} url={preview.url} />
      )}
    </div>
  );
}
