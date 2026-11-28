import { useEffect, useRef, useState } from "react";
import { useConversation, useTimbalRuntime } from "@timbal-ai/timbal-react";

import { firstLine } from "@/blocks/chat-thread/conversations";

export type HistoryState = "idle" | "loading" | "error";

/**
 * Keeps the runtime's thread in step with the conversation the page asks for.
 * Renders nothing.
 * - An id the thread does not hold: fetch its turns and load them (once per id).
 * - No id while holding something: clear, for a new thread.
 * - A new thread's first assistant turn carries the root run id: report it,
 *   so the page can put it in the URL without the thread reloading.
 */
export function ConversationSync({
  conversationId,
  workforceId,
  onHistory,
  onTitle,
  onStart,
}: {
  conversationId?: string;
  workforceId: string;
  /** Where loading the asked-for conversation stands. */
  onHistory: (state: HistoryState) => void;
  /** The thread's title (its first user message), or null while empty. */
  onTitle?: (title: string | null) => void;
  /** A fresh thread just received its id. */
  onStart?: (conversationId: string) => void;
}) {
  const runtime = useTimbalRuntime();

  const firstUser = runtime.messages.find((message) => message.role === "user");
  const firstText = firstUser?.content.find((part) => part.type === "text");
  const title = firstText && "text" in firstText ? firstLine(firstText.text) : null;
  useEffect(() => {
    onTitle?.(title);
    // The title is the intent; `onTitle` may be a new function on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title]);

  // The conversation whose turns the thread currently holds: loaded from
  // history, or a fresh thread that just got its id. Kept in a ref (written
  // synchronously, so a prop change landing before or after the state update
  // cannot reopen a fetch) mirrored into state to render.
  const heldRef = useRef<string | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const hold = (id: string | null) => {
    heldRef.current = id;
    setHeld(id);
  };

  const needsLoad = Boolean(conversationId) && conversationId !== held && conversationId !== heldRef.current;
  const { messages, isLoading, error } = useConversation({
    conversationId: needsLoad ? conversationId : null,
    workforceId,
    enabled: needsLoad,
  });

  // The hook starts with isLoading=false and no messages, so "not loading"
  // alone is not "loaded": wait until a fetch for this id has started and ended.
  const fetchStarted = useRef(false);
  useEffect(() => {
    if (isLoading) fetchStarted.current = true;
  }, [isLoading]);
  useEffect(() => {
    if (!needsLoad || !conversationId || isLoading || !fetchStarted.current) return;
    fetchStarted.current = false;
    // A conversation with no turns does not exist: say so instead of opening an empty thread under its address.
    if (error || messages.length === 0) {
      console.error("[chat] could not load conversation", conversationId, error ?? "it has no turns");
      setFailed(true);
      return;
    }
    runtime.loadMessages(messages);
    hold(conversationId);
    // `runtime` is a stable provider value; `messages` changes when the fetch lands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsLoad, isLoading, error, messages, conversationId]);

  // No id while holding something: a new thread.
  useEffect(() => {
    setFailed(false);
    if (conversationId || heldRef.current === null) return;
    runtime.clear();
    hold(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  const history: HistoryState = !needsLoad ? "idle" : failed ? "error" : "loading";
  useEffect(() => {
    onHistory(history);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history]);

  // A fresh thread (nothing held, no id asked for) gets its id from the first
  // assistant turn. Loaded turns carry run ids too, hence the `held` guard.
  const firstRunId = runtime.messages.find((message) => message.role === "assistant" && message.runId)?.runId;
  const freshRunId = !conversationId && held === null ? firstRunId : undefined;
  useEffect(() => {
    if (!freshRunId) return;
    hold(freshRunId);
    onStart?.(freshRunId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [freshRunId]);

  return null;
}
