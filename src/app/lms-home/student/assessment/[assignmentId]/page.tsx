"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Paperclip } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import FileUploadField from "@/components/ui/custom/file-upload-field";
import { GetAssignmentAction, GetMyAssignmentsAction } from "@/reads/assignment";
import { SubmitAssignmentAction } from "@/server/submission";
import { Assignment } from "@/types/assignment";
import { Submission } from "@/types/submission";
import { UploadedFile } from "@/lib/cloudinary-upload";
import { SUBMISSION_ATTACHMENT_UPLOAD_LIMITS } from "@/constants/upload-limits";
import ResourcePreviewDialog from "@/components/resources/ResourcePreviewDialog";

export default function AssignmentDetailPage() {
  const { assignmentId } = useParams();
  const router = useRouter();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [attachment, setAttachment] = useState<UploadedFile | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ title: string; url: string } | null>(null);

  useEffect(() => {
    const load = async () => {
      // Asked for together: these do not depend on one another.
      const mineRead = GetMyAssignmentsAction();
      const [assignmentRes, err] = await GetAssignmentAction(assignmentId as string);
      const [mineRes] = await mineRead;

      if (err || !assignmentRes?.data) {
        setMessage(err || "Assignment not found");
        setIsLoading(false);
        return;
      }

      setAssignment(assignmentRes.data);
      // The row for THIS assignment names the child it was set for - a login with more than one enrollment must not file it as the first one.
      const mine = (mineRes?.data ?? []).find((r) => r.assignment.id === assignmentId);
      setStudentId(mine?.student.id ?? null);
      setSubmission(mine?.submission ?? null);
      setIsLoading(false);
    };
    load();
  }, [assignmentId]);

  const handleSubmit = async () => {
    if (!content.trim() && !fileUrl.trim() && !attachment) {
      setMessage("Type your answer, add a link, or upload a file before submitting.");
      return;
    }
    if (!studentId) {
      setMessage("This assignment is not set for your account.");
      return;
    }
    setIsSubmitting(true);
    const [res, error] = await SubmitAssignmentAction({
      assignmentId: assignmentId as string,
      studentId,
      content: content || undefined,
      fileUrl: fileUrl || undefined,
      attachment,
    });
    setIsSubmitting(false);
    if (error || !res?.data) {
      setMessage(error || "Failed to submit");
      return;
    }
    setSubmission(res.data);
    setMessage("Submitted successfully!");
  };

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (!assignment) return <div className="p-6">{message || "Assignment not found"}</div>;

  return (
    <div className="min-h-svh bg-white px-4 sm:px-6 py-4 max-w-2xl mx-auto">
      <button
        onClick={() => router.push("/lms-home/student/assessment")}
        className="flex items-center text-gray-700 mb-4 hover:text-blue-500"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        <span className="text-sm font-bold">BACK</span>
      </button>

      <h1 className="text-xl font-semibold mb-2">{assignment.title}</h1>
      <p className="text-sm text-gray-500 mb-4">
        Due {new Date(assignment.dueDate).toLocaleDateString()} · Max score: {assignment.maxScore}
      </p>
      <p className="text-gray-700 mb-6">{assignment.description}</p>

      {/* The tutor's own material for this assignment - opens in the in-app
          viewer, never a new tab. */}
      {(assignment.attachment || assignment.attachmentUrl) && (
        <div className="border rounded-lg p-4 mb-6 space-y-2 bg-gray-50">
          <p className="text-sm font-medium">Assignment material</p>
          {assignment.attachment && (
            <button
              onClick={() => setPreview({ title: assignment.attachment!.fileName, url: assignment.attachment!.url })}
              className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
            >
              <Paperclip className="w-4 h-4" /> {assignment.attachment.fileName}
            </button>
          )}
          {assignment.attachmentUrl && (
            <button
              onClick={() => setPreview({ title: assignment.title, url: assignment.attachmentUrl! })}
              className="flex items-center gap-2 text-sm text-blue-600 hover:underline whitespace-nowrap"
            >
              <Paperclip className="w-4 h-4" /> View linked document
            </button>
          )}
        </div>
      )}

      {message && <p className="text-sm text-blue-600 mb-4">{message}</p>}

      {submission ? (
        <div className="border rounded-lg p-4 space-y-2">
          <p className="text-sm font-medium">Status: {submission.status}</p>
          {submission.content && <p className="text-sm text-gray-600">Your answer: {submission.content}</p>}
          {submission.fileUrl && (
            <p className="text-sm text-gray-600">
              File link:{" "}
              <button
                onClick={() => setPreview({ title: "Your submission", url: submission.fileUrl! })}
                className="text-blue-600 hover:underline"
              >
                {submission.fileUrl}
              </button>
            </p>
          )}
          {submission.attachment && (
            <p className="text-sm text-gray-600">
              Attachment:{" "}
              <button
                onClick={() => setPreview({ title: "Your submission", url: submission.attachment!.url })}
                className="text-blue-600 hover:underline"
              >
                {submission.attachment.fileName}
              </button>
            </p>
          )}
          {submission.status === "GRADED" && (
            <>
              <p className="text-sm font-medium">
                Score: {submission.score}/{assignment.maxScore}
              </p>
              {submission.feedback && <p className="text-sm text-gray-600">Feedback: {submission.feedback}</p>}
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <Textarea
            placeholder="Write your answer here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <Input
            placeholder="Link to file (optional)"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
          />
          <div>
            <p className="text-xs text-gray-500 mb-1">Or attach a file (optional)</p>
            <FileUploadField
              id="submission-attachment"
              folder="submissions/attachments"
              value={attachment}
              onChange={setAttachment}
              limits={SUBMISSION_ATTACHMENT_UPLOAD_LIMITS}
            />
          </div>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit Assignment"}
          </Button>
        </div>
      )}

      {preview && (
        <ResourcePreviewDialog open={!!preview} onOpenChange={(open) => !open && setPreview(null)} title={preview.title} url={preview.url} />
      )}
    </div>
  );
}
