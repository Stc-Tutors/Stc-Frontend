"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Send, Users } from "lucide-react";
import { useUser } from "@/contexts/user-context";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SendMessageAction, StartConversationWithAction, MarkConversationReadAction } from "@/server/message";
import { GetConversationsAction, GetMessagesAction, GetMyContactsAction } from "@/reads/message";
import { Conversation, ConversationParticipant, Message } from "@/types/message";
import { peekCached, setCached } from "@/lib/client-cache";
import { useMessagingSocket } from "@/hooks/use-messaging-socket";
import { MessageStatusTicks } from "@/components/messaging/MessageStatusTicks";
import { PresenceDot } from "@/components/messaging/PresenceDot";
import { ReportDialog } from "@/components/moderation/report-dialog";
import { ReportedEntityType } from "@/types/moderation";

const ROLE_LABELS: Record<string, string> = {
  STUDENT: "Student",
  PARENT: "Parent",
  TUTOR: "Tutor",
  HOD: "HOD",
  STC_ADMIN: "STC Admin",
  TUTOR_ADMIN: "Tutor Admin",
  SUPER_ADMIN: "Super Admin",
  ALMIGHTY_ADMIN: "Super Admin",
};

interface ContactRow {
  contact: ConversationParticipant;
  conversationId: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
}

// Id prefix of a message shown before the server has confirmed it (see handleSend).
const PENDING_PREFIX = "pending:";

function otherParticipant(conversation: Conversation, myId: string): ConversationParticipant | undefined {
  return conversation.participants.find(
    (p): p is ConversationParticipant => typeof p !== "string" && p.id !== myId
  );
}

// What was last on screen, so coming back to Messages (or to a thread) paints at once while the latest loads behind it. In the client
// cache because that is emptied when the signed-in person changes.
const CONTACTS_KEY = "messages:contacts";
const CONVERSATIONS_KEY = "messages:conversations";
const threadKey = (id: string) => `messages:thread:${id}`;

// Everyone this person can message plus every conversation they are in, newest first. Works with either half missing, so the
// conversations show as soon as they arrive instead of waiting for the (slower) contact list.
//
// A conversation someone else started with this user directly (e.g. a Super Admin messaging a tutor) is always real - they got a
// notification and a live participant slot - even if the sender isn't someone this user would normally see in their own contact list
// (see stcbe's MessageService.getMyContacts: SUPER_ADMIN/ALMIGHTY_ADMIN are deliberately excluded from a tutor/parent/student's own
// contacts). Without adding those here, such a conversation would be visible nowhere and unreplyable, despite the notification.
function buildRows(contacts: ConversationParticipant[], conversations: Conversation[], myId: string | undefined | null): ContactRow[] {
  if (!myId) return [];
  const rows = new Map<string, ContactRow>(
    contacts.map((contact) => [contact.id, { contact, conversationId: null, lastMessageAt: null, unreadCount: 0 }])
  );
  for (const c of conversations) {
    const other = otherParticipant(c, myId);
    if (!other) continue;
    const known = rows.get(other.id);
    // Newest first from the server, so the first conversation with someone is the one to show for them; a further one (a support
    // thread, say) keeps a row of its own.
    const key = known?.conversationId ? c.id : other.id;
    rows.set(key, {
      contact: known && !known.conversationId ? { ...known.contact, online: other.online } : other,
      conversationId: c.id,
      lastMessageAt: c.lastMessageAt,
      unreadCount: c.unreadCount ?? 0,
    });
  }
  return Array.from(rows.values()).sort((a, b) => {
    if (a.lastMessageAt && b.lastMessageAt) return b.lastMessageAt.localeCompare(a.lastMessageAt);
    if (a.lastMessageAt) return -1;
    if (b.lastMessageAt) return 1;
    return `${a.contact.firstName} ${a.contact.lastName}`.localeCompare(`${b.contact.firstName} ${b.contact.lastName}`);
  });
}

// Chat-app-style contact list + thread, replacing the old single
// admin-support-only thread. The resolved contact list (who this person can
// actually message) is entirely server-side - see stcbe's
// MessageService.getMyContacts - so this component just renders whatever
// comes back, whether that's one admin or several (e.g. both a TUTOR_ADMIN
// and an STC_ADMIN assigned to the same student), plus any tutor<->parent/
// student pair a super admin has explicitly granted direct access to.
export default function MessagesPanel({ initialConversationId }: { initialConversationId?: string | null }) {
  const { user } = useUser();
  const [contacts, setContacts] = useState<ConversationParticipant[]>(() => peekCached(CONTACTS_KEY) ?? []);
  // Full conversation objects (not just the ContactRow projection) so a
  // message's sender can be resolved by name/role even in a multi-participant
  // thread (e.g. a support thread with several admins) where "not mine"
  // alone doesn't say which of them actually sent it.
  const [conversations, setConversations] = useState<Conversation[]>(() => peekCached(CONVERSATIONS_KEY) ?? []);
  const rows = useMemo(() => buildRows(contacts, conversations, user?.id), [contacts, conversations, user?.id]);
  // Until both lists have been fetched once - the list itself shows as soon as there is anything in it.
  const [isLoadingContacts, setIsLoadingContacts] = useState(true);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  // Tracks the last conversationId this effect already applied - not just a
  // one-shot boolean, so a second notification (a different conversation, or
  // even the same one after navigating away and back) is re-applied instead
  // of silently doing nothing once this component is already mounted.
  const appliedInitialConversationId = useRef<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState("");
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const conversationIdRef = useRef<string | null>(null);
  // Read by async handlers (never during render); kept current right after every commit.
  useLayoutEffect(() => {
    conversationIdRef.current = conversationId;
  });
  // Guards against out-of-order responses: clicking contact A then quickly
  // clicking contact B starts two overlapping openContact() calls, and
  // without this, whichever one's network request happens to resolve last
  // wins - even if that's A, resolving after B was already selected. That
  // silently left the header showing B while `conversationId`/`messages`
  // (and therefore where a reply actually gets sent) were still A's,
  // making replies appear to go to the wrong person. Each call captures the
  // counter's value at its start and checks it's still current before
  // committing any state.
  const openRequestRef = useRef(0);

  const { joinConversation, leaveConversation } = useMessagingSocket({
    onMessageNew: (message) => {
      if (message.conversation !== conversationIdRef.current) {
        // Not the open thread - just refresh the conversations so unread
        // ordering/timestamps stay current.
        loadConversations();
        return;
      }
      setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]));
    },
    onMessageDelivered: ({ conversationId: cid, userId }) => {
      if (cid !== conversationIdRef.current) return;
      const now = new Date().toISOString();
      setMessages((prev) => prev.map((m) => ({ ...m, deliveredTo: { ...m.deliveredTo, [userId]: now } })));
    },
    onMessageRead: ({ conversationId: cid, userId }) => {
      if (cid !== conversationIdRef.current) return;
      const now = new Date().toISOString();
      setMessages((prev) => prev.map((m) => ({ ...m, readReceipts: { ...m.readReceipts, [userId]: now } })));
    },
    // Android backgrounds the WebView and drops the socket, so a reconnect
    // (e.g. app resumed from the background) may have missed events -
    // refetch whatever's on screen to close that gap.
    onReconnect: () => {
      loadConversations();
      if (conversationIdRef.current) {
        GetMessagesAction(conversationIdRef.current).then(([res]) => setMessages(res?.data ?? []));
      }
    },
  });

  const loadConversations = async () => {
    const [res] = await GetConversationsAction();
    // A failed refresh keeps what is on screen.
    if (!res?.data) return;
    setConversations(res.data);
    setCached(CONVERSATIONS_KEY, res.data);
  };

  const loadContacts = async () => {
    const [res] = await GetMyContactsAction();
    if (!res?.data) return;
    setContacts(res.data);
    setCached(CONTACTS_KEY, res.data);
  };

  useEffect(() => {
    queueMicrotask(() => {
      Promise.all([loadConversations(), loadContacts()]).then(() => setIsLoadingContacts(false));
    });
  }, []);

  // Remember the open thread as it changes (new, sent and read messages), for the next time it is opened.
  useEffect(() => {
    const settled = messages.filter((m) => !m.id.startsWith(PENDING_PREFIX));
    if (conversationId && !isLoadingThread && settled.length > 0) setCached(threadKey(conversationId), settled);
  }, [conversationId, isLoadingThread, messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Keep the socket room membership in sync with whichever thread is open,
  // so message:new/delivered/read only ever arrive for the visible thread.
  useEffect(() => {
    if (!conversationId) return;
    joinConversation(conversationId);
    return () => leaveConversation(conversationId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  const openContact = async (row: ContactRow) => {
    const requestId = ++openRequestRef.current;
    setSelectedContactId(row.contact.id);
    setError(null);
    // Seen before: show it right away and bring it up to date behind.
    const remembered = row.conversationId ? peekCached<Message[]>(threadKey(row.conversationId)) : undefined;
    setIsLoadingThread(!remembered);
    // Clear any previously-open thread up front - if starting this one
    // fails below, the compose box must not be left pointed at a stale
    // conversation (which would let a message get typed and sent to
    // whoever was previously selected instead of a visible error).
    setConversationId(remembered ? row.conversationId : null);
    setMessages(remembered ?? []);

    let id = row.conversationId;
    if (!id) {
      const [res, err] = await StartConversationWithAction(row.contact.id);
      if (openRequestRef.current !== requestId) return; // superseded by a newer click
      if (err || !res?.data) {
        setIsLoadingThread(false);
        setError(err || "Could not start conversation");
        return;
      }
      id = res.data.id;
    }

    const [msgRes, msgError] = await GetMessagesAction(id);
    if (openRequestRef.current !== requestId) return; // superseded by a newer click
    setConversationId(id);
    if (msgRes?.data) {
      // Keep anything sent or received while this was loading.
      const known = new Set([...(remembered ?? []), ...msgRes.data].map((m) => m.id));
      const latest = msgRes.data;
      setMessages((prev) => [...latest, ...prev.filter((m) => !known.has(m.id))]);
    } else {
      setError(msgError ?? "Couldn't load the latest messages. Please try again.");
    }
    setIsLoadingThread(false);
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)));
    // Marking read is a side-effect write, not something the thread's
    // display depends on - don't block showing the just-fetched messages on it.
    MarkConversationReadAction(id).then(() => loadConversations());
  };

  // Deep-link from a notification (e.g. "New message") straight into the
  // conversation it's about, instead of leaving the user on the bare list.
  useEffect(() => {
    if (!initialConversationId || appliedInitialConversationId.current === initialConversationId || isLoadingContacts) return;
    const row = rows.find((r) => r.conversationId === initialConversationId);
    if (row) {
      appliedInitialConversationId.current = initialConversationId;
      queueMicrotask(() => openContact(row));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialConversationId, isLoadingContacts, rows]);

  // Optimistic send: the message shows in the thread (marked "Sending...") and the box clears the moment Send is pressed,
  // instead of after the round trip. When the server answers, the placeholder is swapped for the real message; if the send
  // fails, the placeholder is removed and the text goes back in the box so nothing typed is lost.
  const handleSend = async () => {
    const text = body.trim();
    if (!conversationId || !text || !user) return;
    const sendingToConversationId = conversationId;
    const now = new Date().toISOString();
    const tempId = `${PENDING_PREFIX}${now}:${Math.random().toString(36).slice(2)}`;
    setMessages((prev) => [
      ...prev,
      { id: tempId, conversation: sendingToConversationId, sender: user.id, body: text, deliveredTo: { [user.id]: now }, readReceipts: { [user.id]: now }, createdAt: now },
    ]);
    setBody("");
    setError(null);
    const [res, err] = await SendMessageAction(sendingToConversationId, text);
    if (err || !res?.data) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setBody((current) => current || text);
      setError(err ?? "Message not sent. Please try again.");
      return;
    }
    // The POST response already carries the created message - no need for a
    // separate GET round-trip to see our own just-sent message (this used to
    // add a full extra request's worth of latency to every send). The
    // socket's own message:new echo would eventually add it too, but this
    // way it appears the instant the send itself completes; onMessageNew's
    // existing dedup-by-id skips it if the echo arrives moments later. Only
    // apply it if the user hasn't switched to a different conversation while
    // the send was in flight - otherwise it'd inject a message into whatever
    // thread is now on screen.
    if (conversationIdRef.current === sendingToConversationId) {
      const sent = res.data;
      // The socket echo may already have added the real message - then just drop the placeholder.
      setMessages((prev) =>
        prev.some((m) => m.id === sent.id) ? prev.filter((m) => m.id !== tempId) : prev.map((m) => (m.id === tempId ? sent : m))
      );
    }
    loadConversations();
  };

  const selectedContact = rows.find((r) => r.contact.id === selectedContactId)?.contact;
  const activeConversation = conversations.find((c) => c.id === conversationId);

  // Resolves a message's sender to "Name (Role)" - looks at the open
  // conversation's actual participant list first (so a group/support thread
  // with several admins shows which specific one sent a given message, not
  // just "not me"), falling back to the selected contact for the moment
  // right after starting a brand new 1:1 thread, before its conversation
  // object has round-tripped back into state.
  const senderLabel = (senderId: string): string => {
    if (senderId === user?.id) return user ? `You (${ROLE_LABELS[user.role] ?? user.role})` : "You";
    const participants =
      activeConversation?.participants.filter((p): p is ConversationParticipant => typeof p !== "string") ?? [];
    const sender = participants.find((p) => p.id === senderId) ?? selectedContact;
    if (!sender) return "Unknown";
    return `${sender.firstName} ${sender.lastName} (${ROLE_LABELS[sender.role] ?? sender.role})`;
  };

  return (
    <div className="flex h-[calc(100svh-8rem)] sm:h-[calc(100svh-9rem)] bg-white shadow rounded-lg overflow-hidden">
      {/* Contact list */}
      {/* On a phone the list and the thread cannot sit side by side: show one at a time (list first, thread once someone is picked). */}
      <div className={`${selectedContact ? "hidden sm:flex" : "flex"} w-full sm:w-80 border-r flex-col shrink-0`}>
        <div className="flex items-center gap-2 p-4 border-b">
          <Users className="size-5 text-blue-600" />
          <h2 className="font-semibold text-gray-900">Messages</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {isLoadingContacts && rows.length === 0 ? (
            <p className="text-sm text-gray-500 p-4">Loading...</p>
          ) : rows.length === 0 ? (
            <p className="text-sm text-gray-500 p-4">No one to message yet.</p>
          ) : (
            rows.map((row) => {
              const hasUnread = row.unreadCount > 0 && row.contact.id !== selectedContactId;
              return (
                <button
                  key={row.contact.id}
                  onClick={() => openContact(row)}
                  className={`w-full flex items-center gap-3 p-3 text-left hover:bg-blue-50 border-b transition ${
                    selectedContactId === row.contact.id ? "bg-blue-100" : hasUnread ? "bg-blue-50/60" : ""
                  }`}
                >
                  <div className="relative shrink-0">
                    <Avatar className="size-9">
                      <AvatarImage src={row.contact.avatarUrl} alt={row.contact.firstName} />
                      <AvatarFallback className="bg-blue-100 text-blue-700">
                        {row.contact.firstName?.[0]}
                        {row.contact.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <PresenceDot online={row.contact.online} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm truncate ${hasUnread ? "font-semibold text-gray-900" : "font-medium text-gray-900"}`}>
                      {row.contact.firstName} {row.contact.lastName}
                    </p>
                    <span className="text-[11px] bg-gray-100 text-gray-600 rounded-full px-1.5 py-0.5 whitespace-nowrap shrink-0">
                      {ROLE_LABELS[row.contact.role] ?? row.contact.role}
                    </span>
                  </div>
                  {hasUnread && (
                    <span className="shrink-0 bg-red-500 text-white text-[10px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 whitespace-nowrap">
                      {row.unreadCount > 9 ? "9+" : row.unreadCount}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Thread */}
      <div className={`${selectedContact ? "flex" : "hidden sm:flex"} flex-1 flex-col min-w-0`}>
        {!selectedContact ? (
          <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
            Select someone to start chatting
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 p-3 sm:p-4 border-b">
              <button
                type="button"
                onClick={() => {
                  openRequestRef.current++;
                  setSelectedContactId(null);
                  setConversationId(null);
                  setMessages([]);
                  setError(null);
                  setIsLoadingThread(false);
                }}
                className="sm:hidden -ml-1 flex size-10 shrink-0 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"
                aria-label="Back to conversations"
              >
                <ArrowLeft className="size-5" />
              </button>
              <div className="relative shrink-0">
                <Avatar className="size-9">
                  <AvatarImage src={selectedContact.avatarUrl} alt={selectedContact.firstName} />
                  <AvatarFallback className="bg-blue-100 text-blue-700">
                    {selectedContact.firstName?.[0]}
                    {selectedContact.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <PresenceDot online={selectedContact.online} />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-gray-900 leading-tight truncate">
                  {selectedContact.firstName} {selectedContact.lastName}
                </h3>
                <p className="text-xs text-gray-500">
                  {selectedContact.online ? "Online" : ROLE_LABELS[selectedContact.role] ?? selectedContact.role}
                </p>
              </div>
            </div>

            {error && <p className="text-sm text-red-500 px-4 pt-2">{error}</p>}

            {isLoadingThread ? (
              <div className="flex-1 flex items-center justify-center text-sm text-gray-500">Loading...</div>
            ) : (
              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-1.5">
                {messages.length === 0 ? (
                  <p className="text-sm text-gray-500">No messages yet - say hello.</p>
                ) : (
                  messages.map((m) => {
                    const isMine = m.sender === user?.id;
                    const isPending = m.id.startsWith(PENDING_PREFIX);
                    return (
                      <div key={m.id} className={`max-w-[85%] sm:max-w-md ${isMine ? "ml-auto" : ""} ${isPending ? "opacity-70" : ""}`}>
                        <p className={`text-[11px] font-medium text-gray-500 mb-0.5 ${isMine ? "text-right" : ""}`}>
                          {senderLabel(m.sender)}
                        </p>
                        <div
                          className={`p-3 rounded-2xl text-sm break-words [overflow-wrap:anywhere] ${
                            isMine ? "bg-blue-600 text-white rounded-br-sm" : "bg-gray-100 text-gray-800 rounded-bl-sm"
                          }`}
                        >
                          {m.body}
                        </div>
                        <p className={`flex items-center gap-1 text-[11px] mt-1 text-gray-500 ${isMine ? "justify-end" : ""}`}>
                          {new Date(m.createdAt).toLocaleString([], {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {isPending ? <span>Sending...</span> : isMine && <MessageStatusTicks message={m} otherParticipantIds={[selectedContact.id]} />}
                        </p>
                        {!isMine && !isPending && (
                          <ReportDialog entityType={ReportedEntityType.MESSAGE} entityId={m.id} className="text-[11px] text-gray-500 hover:text-red-600" />
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>
            )}

            <div className="flex gap-2 p-3 sm:p-4 border-t pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <input
                value={body}
                onChange={(e) => setBody(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                disabled={!conversationId}
                placeholder={
                  conversationId ? `Message ${selectedContact.firstName}...` : "Unable to message this person"
                }
                className="flex-1 border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
              />
              <button
                onClick={handleSend}
                disabled={!conversationId || !body.trim()}
                className="bg-blue-600 text-white size-10 shrink-0 rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center"
                aria-label="Send message"
              >
                <Send className="size-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
