import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { ConversationScreen } from "@/archetypes/conversation";
import { ChatThread } from "@/blocks/chat-thread/chat-thread";
import { useVoiceCall } from "@/blocks/voice-call/use-voice-call";
import { VoiceCallBar, VoiceCallButton } from "@/blocks/voice-call/voice-call";
import { isVoiceEnabled } from "@/config";
import { useWorkspace } from "@/lib/workspace";
import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/ui/dropdown-menu";
import { ChevronDown, MessageSquare } from "@/ui/icons";
import { Skeleton } from "@/ui/skeleton";
import { EmptyState } from "@/ui/state";

/**
 * The chat template: a conversation with one of the backend's agents, the
 * same in every app. `/chat` is a new thread, `/chat/:conversationId` a past
 * one; the rail lists the recent ones (`recent-conversations.tsx`). The
 * header names the open conversation and, when the backend has several
 * agents, carries the menu that picks one.
 *
 * Voice is the same agent by voice: the button beside the composer starts a
 * call on the Timbal SDK and the call's bar sits above the composer while it
 * lasts. Set `VITE_VOICE=0` where the agent takes no calls.
 *
 * Starter prompts and the welcome line are the product's: pass `suggestions`
 * and `welcome` to `ChatThread` below.
 */
export default function ChatPage() {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const navigate = useNavigate();
  const { workforces, workforceId, bumpHistory } = useWorkspace();
  const [title, setTitle] = useState<string | null>(null);

  // Switching agent leaves the old conversation behind. The first resolution
  // (undefined → id) must keep a deep-linked /chat/:id.
  const previousWorkforce = useRef<string | undefined>(undefined);
  useEffect(() => {
    const previous = previousWorkforce.current;
    previousWorkforce.current = workforceId;
    if (previous && workforceId && previous !== workforceId && conversationId) navigate("/chat", { replace: true });
    // Only when the agent changes, not on every conversation change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workforceId]);

  const onConversationStart = useCallback(
    (id: string) => {
      navigate(`/chat/${encodeURIComponent(id)}`, { replace: true });
      bumpHistory();
    },
    [navigate, bumpHistory],
  );

  return (
    <ConversationScreen>
      <ScreenHeader title={conversationId ? (title ?? "Conversation") : undefined} actions={<AgentMenu />} />
      {workforceId ? (
        <AgentThread
          key={workforceId}
          workforceId={workforceId}
          agentName={workforces.selected?.name}
          conversationId={conversationId}
          onConversationStart={onConversationStart}
          onTitleChange={setTitle}
        />
      ) : workforces.isLoading ? (
        <div aria-busy="true" data-pending className="mx-auto flex w-full max-w-(--thread-max-width) flex-1 flex-col justify-end px-4 pb-6">
          <span className="sr-only">Loading</span>
          <Skeleton className="h-28 w-full rounded-(--composer-radius)" />
        </div>
      ) : (
        <EmptyState
          className="flex-1"
          icon={<MessageSquare />}
          title="No agent to talk to yet"
          description="This project has no agents. Create one in Timbal and it will answer here."
        />
      )}
    </ConversationScreen>
  );
}

/** One agent's thread and its voice call. Keyed by agent: switching agent ends the call. */
function AgentThread({
  workforceId,
  agentName,
  conversationId,
  onConversationStart,
  onTitleChange,
}: {
  workforceId: string;
  agentName?: string;
  conversationId?: string;
  onConversationStart: (id: string) => void;
  onTitleChange: (title: string | null) => void;
}) {
  const call = useVoiceCall({ agentId: workforceId });
  return (
    <ChatThread
      workforceId={workforceId}
      conversationId={conversationId}
      onConversationStart={onConversationStart}
      onTitleChange={onTitleChange}
      welcome={{ title: import.meta.env.VITE_WELCOME_HEADING || undefined, description: import.meta.env.VITE_WELCOME_SUBHEADING || undefined }}
      composerActions={isVoiceEnabled ? <VoiceCallButton call={call} /> : undefined}
      composerBanner={isVoiceEnabled && call.status !== "idle" ? <VoiceCallBar call={call} agentName={agentName} /> : undefined}
    />
  );
}

/** Which agent the thread talks to. Hidden when the backend exposes a single one. */
function AgentMenu() {
  const { workforces } = useWorkspace();
  const { workforces: items, selected, selectedId, setSelectedId } = workforces;
  if (items.length < 2) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="max-w-40 sm:max-w-56">
          <span className="truncate">{selected?.name ?? "Agent"}</span>
          <ChevronDown className="text-icon-muted" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuLabel>Agent</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={selectedId} onValueChange={setSelectedId}>
          {items.map((item) => {
            const id = item.id ?? item.uid ?? item.name ?? "";
            return (
              <DropdownMenuRadioItem key={id} value={id}>
                <span className="min-w-0 flex-1 truncate">{item.name ?? id}</span>
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
