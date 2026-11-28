import { useState } from "react";
import { TimbalRuntimeProvider } from "@timbal-ai/timbal-react";

import { ChatThreadView, type ChatThreadViewProps } from "@/blocks/chat-thread/chat-thread-view";
import { ConversationSync, type HistoryState } from "@/blocks/chat-thread/conversation-sync";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/ui/skeleton";
import { ErrorState } from "@/ui/state";

export interface ChatThreadProps extends ChatThreadViewProps {
  /** The agent the thread talks to. */
  workforceId: string;
  /** A past conversation to open. Leave it out for a new thread. */
  conversationId?: string;
  /** A new thread got its id with the first reply: put it in the URL. */
  onConversationStart?: (conversationId: string) => void;
  /** The thread's title (its first message), for the page header. Null while empty. */
  onTitleChange?: (title: string | null) => void;
}

/**
 * A conversation with an agent on the Timbal runtime, in whatever region it
 * is given: streaming, tool rows, uploads and artifacts are the runtime's;
 * the welcome, the composer and charts wear this app's look. The composer
 * stays pinned to the bottom. Opening a past conversation shows a skeleton
 * while it loads and says so, with a retry, if it cannot.
 *
 * The runtime has no side channel for page context: what the agent should
 * know about the screen goes in a suggestion's `prompt`.
 *
 * @avoid Hand-rolling a message list, a composer or streaming. A history of
 *   events nobody replies to: that is `ActivityFeed`.
 * @example
 * <ChatThread
 *   workforceId={workforceId}
 *   conversationId={conversationId}
 *   onConversationStart={(id) => navigate(`/chat/${id}`, { replace: true })}
 *   welcome={{ title: "Ask about your orders" }}
 *   suggestions={[{ title: "Late orders this week" }]}
 * />
 */
export function ChatThread({ workforceId, conversationId, onConversationStart, onTitleChange, className, ...view }: ChatThreadProps) {
  const [history, setHistory] = useState<HistoryState>(conversationId ? "loading" : "idle");
  const [attempt, setAttempt] = useState(0);
  const panel = view.variant === "panel";

  return (
    <TimbalRuntimeProvider key={workforceId} workforceId={workforceId} attachments={view.attachments === false ? null : true} debug={import.meta.env.DEV}>
      <ConversationSync
        key={attempt}
        conversationId={conversationId}
        workforceId={workforceId}
        onHistory={setHistory}
        onTitle={onTitleChange}
        onStart={onConversationStart}
      />
      {history === "error" ? (
        <div className={cn("flex min-h-0 flex-1 flex-col justify-center", className)}>
          <ErrorState message="This conversation could not be loaded." onRetry={() => setAttempt((count) => count + 1)} />
        </div>
      ) : history === "loading" ? (
        <div aria-busy="true" className={cn("mx-auto flex min-h-0 w-full flex-1 flex-col gap-6 px-4 pt-6 pb-6", !panel && "max-w-(--thread-max-width)", className)}>
          <span className="sr-only">Loading conversation</span>
          <Skeleton className="h-9 w-2/5 self-end rounded-2xl" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
          </div>
          <Skeleton className="h-9 w-1/3 self-end rounded-2xl" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-10/12" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <Skeleton className="mt-auto h-28 w-full rounded-(--composer-radius)" />
        </div>
      ) : (
        <ChatThreadView {...view} className={className} />
      )}
    </TimbalRuntimeProvider>
  );
}
