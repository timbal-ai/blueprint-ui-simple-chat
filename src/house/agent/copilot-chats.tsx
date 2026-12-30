import { useEffect, useRef } from "react";
import { useConversations, type RunPreview } from "@timbal-ai/timbal-react";

import { isConversation } from "@/chat/thread/conversations";
import { historyAgo, runDate } from "@/chat/thread/history-when";
import { useRunTitle } from "@/chat/thread/use-run-title";
import { useThreadTitle } from "@/chat/thread/use-thread-title";
import { useCopilotCapabilities } from "@/house/agent/copilot-capabilities";
import { useCopilot } from "@/house/agent/copilot-state";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { EmptyState } from "@/stacks/ui/empty-state";
import { Skeleton, SkeletonGroup } from "@/stacks/ui/skeleton";

/** Rows whose title is read from their trace: the first screenful, so a long history does not open a read for each. */
const TITLED_ROWS = 40;
const say = words.agent;

/**
 * The body of the chats view, which "Recent" opens in place of the thread
 * (the reference's copilot "Chats"): one centred column, first the conversation in
 * progress as a raised capsule (its title and how long ago it started), then a
 * small grey label and the earlier ones as plain rows, title at the left and
 * its date at the right. Choosing one opens it in the thread, where the next
 * message continues it; the capsule goes back to the thread as it is. The
 * header (back, the word, a new conversation) is the panel's.
 *
 * It reads what the runtime package reads (`useConversations`: `GET /runs`
 * with `roots=true` for this workforce, and each row's trace for its title)
 * and is only mounted when the view is first opened, so nothing is read before.
 * The host API has to serve that route; where its document lists no `/runs`
 * nothing is requested and the column says so under the current conversation.
 * Where it answers 404 anyway it says the same and offers the retry, and it
 * lights up by itself when it does.
 *
 * There is no rename, pin or delete: neither the SDK nor the API has them.
 */
export function CopilotChats({
  agentId,
  name,
  startedAt,
  hasThread,
  onOpen,
  onBack,
}: {
  agentId: string | null;
  name: string;
  startedAt: Date | null;
  hasThread: boolean;
  onOpen: () => void;
  onBack: () => void;
}) {
  const { open, conversationId, openConversation } = useCopilot();
  const title = useThreadTitle();
  const { history } = useCopilotCapabilities();
  const { conversations, isLoading, isLoadingMore, error, hasMore, loadMore, refresh } = useConversations({
    workforceId: agentId ?? "",
    enabled: open && Boolean(agentId) && history === true,
  });
  const unserved = history === false;

  // The thread got its id (or another one was opened): the list may have a new first row.
  const seen = useRef(conversationId);
  useEffect(() => {
    if (seen.current === conversationId) return;
    seen.current = conversationId;
    if (open && conversationId) refresh().catch((reason: unknown) => console.error("[chat] history refresh failed", reason));
    // `refresh` is recreated by the hook on every render; the id is the intent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, open]);

  const retry = () => {
    refresh().catch((reason: unknown) => console.error("[chat] history refresh failed", reason));
  };
  // A host without the runs route answers 404: a different thing to say than a dropped connection.
  const missing = unserved || Boolean(error && /\(404\)/.test(error.message));
  // Nobody can be told apart (sign-in is off), or this account may not read its runs: asking again changes nothing.
  const closed = Boolean(error && /\(403\)/.test(error.message));
  const mine = conversations.find((run) => isConversation(run, conversationId));
  const earlier = conversations.filter((run) => run !== mine);
  const mineSince = runDate(mine?.created_at) ?? startedAt;

  return (
    <nav aria-label={say.chats} aria-busy={isLoading || undefined} className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-(--copilot-inset)">
      <div className="mx-auto flex w-full max-w-160 flex-col pt-1.5 pb-6">
        {hasThread ? (
          <button
            type="button"
            aria-current="true"
            onClick={onBack}
            className="flex h-10 w-full shrink-0 items-center gap-3 rounded-full bg-raised px-4 text-left text-(length:--rail-row-text) leading-5 font-medium text-ink-strong shadow-(--shadow-raised) outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) focus-visible:shadow-(--shadow-focus) motion-reduce:transition-none max-lg:text-sm"
          >
            <span className="min-w-0 flex-1 truncate">{title ?? say.untitled}</span>
            <span className="shrink-0 text-xs font-normal text-ink-tertiary tabular-nums">{mineSince ? historyAgo(mineSince) : say.now}</span>
          </button>
        ) : null}

        {(error || unserved) && earlier.length === 0 ? (
          <EmptyState
            variant="error"
            size="sm"
            align="start"
            className="px-4 pt-5"
            title={missing ? say.historyMissing : closed ? say.historyClosed : say.historyFailed}
            description={missing ? say.historyMissingText : closed ? say.historyClosedText : say.connectionText}
            primaryAction={unserved || closed ? undefined : { label: say.retry, onClick: retry }}
          />
        ) : (isLoading || history === null) && earlier.length === 0 ? (
          <SkeletonGroup label={say.loadingChats} className="flex flex-col gap-4 px-4 pt-5">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="flex items-center justify-between gap-6">
                <Skeleton shape="line" height={14} width={`${62 - index * 7}%`} />
                <Skeleton shape="line" height={12} width={32} />
              </div>
            ))}
          </SkeletonGroup>
        ) : earlier.length === 0 ? (
          <EmptyState
            variant="first-use"
            size="sm"
            align="start"
            className="px-4 pt-5"
            title={say.noChats}
            description={say.noChatsText(name)}
          />
        ) : (
          <>
            {/* The small grey label: what follows is not the conversation in progress. */}
            <h3 className={cn("flex h-7 shrink-0 items-center px-4 text-xs text-ink-secondary", hasThread ? "mt-4" : "mt-1")}>{say.earlier}</h3>
            {earlier.map((run) => (
              <ChatRow
                key={String(run.id)}
                run={run}
                titled={conversations.indexOf(run) < TITLED_ROWS}
                onOpen={() => {
                  openConversation(String(run.id));
                  onOpen();
                }}
              />
            ))}
            {hasMore ? (
              <Button variant="ghost" size="xs" className="mt-2 self-center" loading={isLoadingMore} onClick={() => void loadMore()}>
                {say.loadMore}
              </Button>
            ) : null}
          </>
        )}
      </div>
    </nav>
  );
}

function ChatRow({ run, titled, onOpen }: { run: RunPreview; titled: boolean; onOpen: () => void }) {
  const title = useRunTitle(run, titled);
  const created = runDate(run.created_at);
  return (
    // A plain row: the title at the capsule's text edge, its date at the other, a soft fill under the pointer.
    <button
      type="button"
      onClick={onOpen}
      className="flex h-9 w-full shrink-0 items-center gap-3 rounded-full px-4 text-left text-(length:--rail-row-text) leading-5 font-medium text-ink outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:bg-fill-hover focus-visible:shadow-(--shadow-focus) max-lg:h-11 max-lg:text-sm motion-reduce:transition-none"
    >
      <span className={cn("min-w-0 flex-1 truncate", !title && "font-normal text-ink-tertiary")}>{title ?? say.conversation}</span>
      <span className="shrink-0 text-xs font-normal text-ink-tertiary tabular-nums">{created ? historyAgo(created) : ""}</span>
    </button>
  );
}
