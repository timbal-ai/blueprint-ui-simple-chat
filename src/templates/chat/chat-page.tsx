import { useEffect, useRef, useState } from "react";
import { Thread, TimbalRuntimeProvider, useConversation, useTimbalRuntime } from "@timbal-ai/timbal-react";
import { useNavigate, useParams } from "react-router-dom";

import { chatArtifactRenderers, chatComponents } from "@/templates/chat/slots";
import { ChevronDown } from "@/ui/icons";
import { PageHeader } from "@/shell/page-header";
import { Button } from "@/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { Skeleton } from "@/ui/skeleton";
import { firstLine } from "@/templates/chat/conversations";
import { useWorkspace } from "@/lib/workspace";

/**
 * Chat on the Timbal runtime: `TimbalRuntimeProvider` owns streaming, uploads
 * and artifacts, and `Thread` renders the conversation. Messages, markdown and
 * tool rows are the runtime's own, dressed by the theme (styles/theme.css);
 * the welcome, the composer and chart artifacts are this app's
 * (components/chat). `/chat` is a new thread, `/chat/:conversationId` a past one.
 *
 * The header names the open conversation; a new one starts from the rail's
 * first row. Starter prompts are the product's to supply: pass
 * `suggestions` to `Thread` when the agent has real ones.
 */
export default function ChatPage() {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const navigate = useNavigate();
  const { workforces, workforceId, bumpHistory } = useWorkspace();
  // Reported by ConversationSync from inside the runtime: the open thread's first user message.
  const [title, setTitle] = useState<string | null>(null);

  // Switching workforce leaves the old conversation behind. The first
  // resolution (undefined → id) must keep a deep-linked /chat/:id.
  const previousWorkforce = useRef<string | undefined>(undefined);
  useEffect(() => {
    const previous = previousWorkforce.current;
    previousWorkforce.current = workforceId;
    if (previous && workforceId && previous !== workforceId && conversationId) {
      navigate("/chat", { replace: true });
    }
    // Only when the workforce changes, not on every conversation change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workforceId]);

  return (
    <>
      <PageHeader title={conversationId ? (title ?? "Conversation") : undefined} actions={<WorkforceMenu />} />

      {workforceId ? (
        <TimbalRuntimeProvider key={workforceId} workforceId={workforceId} attachments debug={import.meta.env.DEV}>
          <ConversationSync
            conversationId={conversationId}
            workforceId={workforceId}
            onTitle={setTitle}
            onAdopted={bumpHistory}
          />
          <Thread
            welcome={{
              heading: import.meta.env.VITE_WELCOME_HEADING || undefined,
              subheading: import.meta.env.VITE_WELCOME_SUBHEADING || undefined,
            }}
            components={chatComponents}
            artifacts={{ renderers: chatArtifactRenderers }}
            className="min-h-0 flex-1"
          />
        </TimbalRuntimeProvider>
      ) : workforces.isLoading ? (
        <div className="flex flex-1 flex-col items-center justify-end gap-3 px-4 pb-6" aria-busy>
          <Skeleton className="h-[7.75rem] w-full max-w-[44rem] rounded-(--composer-radius)" />
        </div>
      ) : null}
    </>
  );
}

/** Which agent the thread talks to. Hidden when the backend exposes a single one. */
function WorkforceMenu() {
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

/**
 * Keeps the runtime's thread in step with the URL. Renders nothing.
 * - `/chat/:id` → fetch the conversation's turns and `loadMessages` them (once per id).
 * - `/chat`     → `clear()` whatever was loaded.
 * - A new thread's first assistant turn carries the root run id → replace the
 *   URL with `/chat/:runId` without remounting, so history and refresh work.
 */
function ConversationSync({
  conversationId,
  workforceId,
  onTitle,
  onAdopted,
}: {
  conversationId?: string;
  workforceId: string;
  /** The thread's title (first user message), or null while empty. */
  onTitle: (title: string | null) => void;
  /** A fresh thread just received its run id (the sidebar should re-list). */
  onAdopted: () => void;
}) {
  const runtime = useTimbalRuntime();
  const navigate = useNavigate();

  const firstUser = runtime.messages.find((message) => message.role === "user");
  const firstText = firstUser?.content.find((part) => part.type === "text");
  const title = firstText && "text" in firstText ? firstLine(firstText.text) : null;
  useEffect(() => {
    onTitle(title);
  }, [title, onTitle]);

  // The conversation whose turns the thread currently holds: hydrated from
  // history, or a fresh thread that just got its run id. Kept in a ref (the
  // source of truth, written synchronously so a navigate() landing before or
  // after the state update can't reopen a fetch) mirrored into state to render.
  const heldRef = useRef<string | null>(null);
  const [held, setHeld] = useState<string | null>(null);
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

  // The hook starts with isLoading=false and empty messages, so "not loading"
  // alone is not "loaded": wait until a fetch for this id has started and ended.
  const fetchStarted = useRef(false);
  useEffect(() => {
    if (isLoading) fetchStarted.current = true;
  }, [isLoading]);
  useEffect(() => {
    if (!needsLoad || !conversationId || isLoading || !fetchStarted.current) return;
    fetchStarted.current = false;
    if (error) {
      console.error("[chat] could not load conversation", conversationId, error);
      runtime.clear();
    } else {
      runtime.loadMessages(messages);
    }
    hold(conversationId);
    // `runtime` is a stable provider value; `messages` changes when the fetch lands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsLoad, isLoading, error, messages, conversationId]);

  // `/chat` while holding something → new thread.
  useEffect(() => {
    if (conversationId || heldRef.current === null) return;
    runtime.clear();
    hold(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  // A fresh thread (nothing held, no id in the URL) gets its id from the first
  // assistant turn. Hydrated turns carry run ids too, hence the `held` guard.
  const firstRunId = runtime.messages.find((message) => message.role === "assistant" && message.runId)?.runId;
  const freshRunId = !conversationId && held === null ? firstRunId : undefined;
  useEffect(() => {
    if (!freshRunId) return;
    hold(freshRunId);
    navigate(`/chat/${encodeURIComponent(freshRunId)}`, { replace: true });
    onAdopted();
  }, [freshRunId, navigate, onAdopted]);

  return null;
}
