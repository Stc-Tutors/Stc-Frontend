"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import MessagesPanel from "@/components/messaging/MessagesPanel";

// Messages for the organisation owner and staff with Messages access: their families, learners, tutors and each other.
export default function OrgMessagesPage() {
  return (
    <Suspense fallback={<div className="min-h-[50svh]" />}>
      <OrgMessagesInner />
    </Suspense>
  );
}

function OrgMessagesInner() {
  const conversationId = useSearchParams().get("conversationId");
  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
        <p className="text-sm text-gray-600">Talk with your families, learners, tutors and staff. Contact details stay private on both sides.</p>
      </div>
      <MessagesPanel initialConversationId={conversationId} />
    </div>
  );
}
