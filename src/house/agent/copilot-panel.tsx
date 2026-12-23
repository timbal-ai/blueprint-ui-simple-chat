import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useTimbalRuntime } from "@timbal-ai/timbal-react";

import { ChatThreadView } from "@/chat/thread/chat-thread-view";
import { ConversationSync, type HistoryState } from "@/chat/thread/conversation-sync";
import { ThreadPending } from "@/chat/thread/thread-pending";
import { useIsMobile } from "@/lib/use-mobile";
import { useCopilotCapabilities } from "@/house/agent/copilot-capabilities";
import { CopilotChats } from "@/house/agent/copilot-chats";
import { useCopilot, useCopilotVoice } from "@/house/agent/copilot-state";
import type { CopilotConfig } from "@/house/config";
import { ChevronLeft, ClockHistory, Maximize, MessageSquare, Minimize, NewChat, X } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { EmptyState } from "@/stacks/ui/empty-state";
import { IconButton } from "@/stacks/ui/icon-button";
import { Tooltip } from "@/stacks/ui/tooltip";

/** The reading column of the thread and its composer in full width (Shopify's, 610px). */
const FULL_COLUMN = "38rem";
const say = words.agent;

/**
 * What is inside the copilot's sheet, after Shopify's Sidekick: a header, and
 * under it one of two views that swap in place.
 *
 * The thread view is the runtime's thread (`ChatThreadView`) with its composer
 * pinned at the bottom: the empty thread is the assistant's mark and one line.
 * Its header is "Recent" at the left (the history glyph and the word) and
 * expand or collapse and close at the right, and nothing else.
 *
 * "Recent" opens the chats view (`CopilotChats`), in docked, full width and
 * on a phone alike: a round back button and the word at the left, a round new
 * conversation at the right, in the place the close button had. The thread
 * stays mounted under it, so back returns to it with its draft and scroll. The
 * chats view is not mounted, so nothing is read, until it is first opened; a
 * panel that closes forgets it, and the next visit starts on the thread.
 *
 * The runtime is mounted above the whole app (`CopilotProvider`): nothing here
 * holds the conversation, so docking, expanding, switching view and closing
 * only move this. Choosing an earlier conversation loads it into the runtime
 * (`ConversationSync`), and the next message continues it. Below `lg` the
 * sheet is already the whole screen, so there is no expand. Escape closes the
 * panel from either header, and from the chats view.
 *
 * Until the agent is known (the API's list on its way) the thread is its
 * skeleton; an API with no agent, or one that does not answer, says so in
 * the thread's place.
 */
export function CopilotPanel({ copilot }: { copilot: CopilotConfig }) {
  const { agent, open, layout, setLayout, setOpen, conversationId, openConversation, adoptConversation } = useCopilot();
  const voice = useCopilotVoice();
  const capabilities = useCopilotCapabilities();
  const isMobile = useIsMobile();
  const runtime = useTimbalRuntime();
  const full = layout === "full" && !isMobile;
  const hasThread = runtime.messages.length > 0 || Boolean(conversationId);
  const [view, setView] = useState<"thread" | "chats">("thread");
  // Mounted the first time it is asked for, so nothing is read before; kept while the panel is open.
  const [wanted, setWanted] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  const [loaded, setLoaded] = useState<HistoryState>("idle");
  const [attempt, setAttempt] = useState(0);
  // When the thread in hand got its first message, for the capsule of the chats view until the list knows better.
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const chatsId = useId();
  const pillId = `${chatsId}-recent`;
  const backId = `${chatsId}-back`;
  const moved = useRef(false);

  // Adjusted while rendering, not in an effect: a panel that closes forgets the chats view, so the next visit starts on the thread.
  if (wasOpen !== open) {
    setWasOpen(open);
    if (!open) {
      setView("thread");
      setWanted(false);
    }
  }
  if (view === "chats" && !wanted) setWanted(true);
  if (runtime.messages.length > 0 && !startedAt) setStartedAt(new Date());
  if (runtime.messages.length === 0 && !conversationId && startedAt) setStartedAt(null);

  // Keyboard users stay oriented across the swap: the control that appears takes focus.
  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }
    document.getElementById(view === "chats" ? backId : pillId)?.focus({ preventScroll: true });
  }, [view, backId, pillId]);

  const closeOnEscape = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    event.preventDefault();
    setOpen(false);
  };

  const startAgain = () => {
    runtime.cancel();
    voice?.end();
    runtime.clear();
    openConversation(null);
    setView("thread");
  };

  return (
    <>
      {agent.id ? (
        <ConversationSync key={attempt} conversationId={conversationId ?? undefined} workforceId={agent.id} onHistory={setLoaded} onStart={adoptConversation} />
      ) : null}
      {/* 10px from the card's edge on three sides and 28px controls: Shopify's header. The left control and the right ones keep their places in both views. */}
      <header onKeyDown={closeOnEscape} className="flex shrink-0 items-center justify-between gap-2 p-(--copilot-inset)">
        <div key={`left-${view}`} data-slot="copilot-header-part" className="flex min-w-0 items-center gap-2.5">
          {view === "chats" ? (
            <>
              <Tooltip content={say.backToChat} placement="bottom">
                <IconButton id={backId} variant="outline" size="xs" className="round-action" aria-label={say.backToChat} onClick={() => setView("thread")}>
                  <ChevronLeft />
                </IconButton>
              </Tooltip>
              <h2 className="min-w-0 truncate text-(length:--rail-row-text) font-medium text-ink-strong max-lg:text-sm">{say.chats}</h2>
            </>
          ) : (
            <Button
              id={pillId}
              variant="secondary"
              size="xs"
              shape="pill"
              leadingIcon={<ClockHistory />}
              aria-controls={chatsId}
              aria-expanded={false}
              className="text-(length:--rail-row-text) font-medium"
              onClick={() => setView("chats")}
            >
              {say.recent}
            </Button>
          )}
        </div>
        <div key={`right-${view}`} data-slot="copilot-header-part" className="flex shrink-0 items-center gap-1.5">
          {view === "chats" ? (
            <Tooltip content={say.newChat} placement="bottom">
              <IconButton variant="outline" size="xs" className="round-action" aria-label={say.newChat} onClick={startAgain}>
                <NewChat />
              </IconButton>
            </Tooltip>
          ) : (
            <>
              {isMobile ? null : (
                <Tooltip content={full ? say.collapse : say.expand} placement="bottom">
                  <IconButton
                    variant="outline"
                    size="xs"
                    className="round-action"
                    aria-label={full ? say.collapseLabel(copilot.name) : say.expandLabel(copilot.name)}
                    onClick={() => setLayout(full ? "docked" : "full")}
                  >
                    {full ? <Minimize /> : <Maximize />}
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip content={say.close} shortcut={["⌘", "J"]} placement="left">
                <IconButton variant="outline" size="xs" className="round-action" aria-label={say.closeLabel(copilot.name)} onClick={() => setOpen(false)}>
                  <X />
                </IconButton>
              </Tooltip>
            </>
          )}
        </div>
      </header>
      <div className="relative min-h-0 flex-1">
        <div data-slot="copilot-view" data-view="thread" data-active={view === "thread" ? "" : undefined} inert={view !== "thread"} aria-hidden={view === "thread" ? undefined : true}>
          {agent.error && !agent.id ? (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
              <EmptyState variant="error" title={say.agentFailed} description={say.connectionText} primaryAction={{ label: say.retry, onClick: agent.retry }} />
            </div>
          ) : !agent.id && !agent.loading ? (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
              <EmptyState variant="first-use" title={say.noAgent} description={say.noAgentText} />
            </div>
          ) : loaded === "error" ? (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
              <EmptyState
                variant="error"
                title={say.openFailed}
                description={say.connectionText}
                primaryAction={{ label: say.retry, onClick: () => setAttempt((count) => count + 1) }}
                secondaryAction={{ label: say.newChat, onClick: startAgain }}
              />
            </div>
          ) : loaded === "loading" || !agent.id ? (
            <ThreadPending label={say.loadingChat} lines variant={full ? "page" : "panel"} composerPlaceholder={say.composer} />
          ) : (
            <ChatThreadView
              variant={full ? "page" : "panel"}
              maxWidth={full ? FULL_COLUMN : undefined}
              attachments={capabilities.files}
              voice={voice ?? undefined}
              dictate={copilot.transcribe ?? undefined}
              mark
              agentName={copilot.name}
              welcome={{ title: copilot.welcome, icon: <MessageSquare size={24} /> }}
              suggestions={copilot.suggestions}
              showSuggestions={copilot.suggestions.length > 0}
              composerPlaceholder={say.composer}
            />
          )}
        </div>
        {wanted ? (
          <div
            id={chatsId}
            data-slot="copilot-view"
            data-view="chats"
            data-active={view === "chats" ? "" : undefined}
            inert={view !== "chats"}
            aria-hidden={view === "chats" ? undefined : true}
            onKeyDown={closeOnEscape}
          >
            <CopilotChats agentId={agent.id} name={copilot.name} startedAt={startedAt} hasThread={hasThread} onOpen={() => setView("thread")} onBack={() => setView("thread")} />
          </div>
        ) : null}
      </div>
    </>
  );
}
