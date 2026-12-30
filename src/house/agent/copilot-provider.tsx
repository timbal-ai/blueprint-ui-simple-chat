import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { TimbalRuntimeProvider, useTimbalRuntime, useWorkforces } from "@timbal-ai/timbal-react";
import { useLocation } from "react-router-dom";

import { FirstMessage } from "@/chat/thread/first-message";
import { inCall } from "@/chat/voice/call-status";
import { isSpoken } from "@/chat/voice/spoken";
import { SpokenTurns } from "@/chat/voice/spoken-turns";
import { useVoiceCall } from "@/chat/voice/use-voice-call";
import { useIsMobile } from "@/lib/use-mobile";
import { useCopilotCapabilities } from "@/house/agent/copilot-capabilities";
import { copilotStatus, CopilotStatusContext, readAnswer, type CopilotStatusValue } from "@/house/agent/copilot-status";
import {
  CopilotContext,
  CopilotVoiceContext,
  readCopilotOpen,
  storeCopilotOpen,
  type CopilotAgent,
  type CopilotLayout,
  type CopilotValue,
} from "@/house/agent/copilot-state";
import type { CopilotConfig } from "@/house/config";
import { words } from "@/house/locale";
import { useScope } from "@/house/scope/scope-state";
import { apiFetch } from "@/lib/api/request";
import { invalidateApi } from "@/lib/api/use-api-query";

/** Below `lg` the panel is a sheet over the screen, and a screen never starts under one. */
const PHONE = "(max-width: 1023.98px)";

interface View {
  open: boolean;
  layout: CopilotLayout;
  /** `full` is for one address: where it was taken, and whether the panel was open before. */
  full?: { at: string; wasOpen: boolean };
}

/** Open again after a reload, docked as always; never open under a phone's sheet. */
function initialView(): View {
  return { open: !window.matchMedia(PHONE).matches && readCopilotOpen(), layout: "docked" };
}

/**
 * The copilot, mounted once above every screen: one conversation with the
 * project's agent on the Timbal runtime, shared by every screen. The shell
 * draws its panel (`CopilotDock`, beside the page) and its pill
 * (`CopilotPill`, at the foot of the page); this is what they share. ⌘J and
 * the rail's row open and close it, and any screen can hand it a question
 * (`useCopilot().ask`).
 *
 * The agent is `copilot.agent`, or the first one the API lists. Because the
 * runtime wraps the whole app, docking, expanding and closing the panel never
 * remount the conversation, nor end a voice call. Whether it was open is remembered between
 * reloads; the layout never is.
 *
 * The runtime has no channel for page context, so the request carries it: the
 * screen (`describe`, the shell's name for the path) and the scope are added
 * to what the agent reads, not to what the person sees. When an answer ends,
 * the reads under `copilot.refresh` are fetched again: the agent may have
 * written.
 */
export function CopilotProvider({ copilot, describe, children }: { copilot: CopilotConfig; describe: (pathname: string) => string; children: ReactNode }) {
  const { pathname } = useLocation();
  const scope = useScope();
  const isMobile = useIsMobile();
  const [view, setView] = useState<View>(initialView);
  const [question, setQuestion] = useState<{ id: number; text: string; files: File[] } | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const capabilities = useCopilotCapabilities();
  const asked = useRef(0);

  const listed = useWorkforces({ enabled: copilot.agent === null });
  const listedRefresh = listed.refresh;
  const agentId = copilot.agent ?? (listed.selectedId || null);
  const retryAgent = useCallback(() => void listedRefresh().catch(() => undefined), [listedRefresh]);
  const listing = copilot.agent === null;
  const agent = useMemo<CopilotAgent>(
    () => ({ id: agentId, loading: listing && listed.isLoading, error: listing ? listed.error : null, retry: retryAgent }),
    [agentId, listing, listed.isLoading, listed.error, retryAgent],
  );

  // The call lives with the copilot, not with the panel: closing the panel leaves it on, and the pill shows it (`PillCall`).
  const call = useVoiceCall({ agentId: agentId ?? "" });
  // One that is up is never taken out of sight, whatever the API answers meanwhile.
  const voice = agentId && (capabilities.voice || inCall(call)) ? call : null;
  const callStart = call.start;
  const callEnd = call.end;

  // The request reads the screen at the time a message goes out, not at the time the runtime was mounted.
  const screen = useRef("");
  useEffect(() => {
    screen.current = scope.id ? `${describe(pathname)} · ${scope.label}` : describe(pathname);
  }, [describe, pathname, scope.id, scope.label]);

  useEffect(() => {
    if (!isMobile) storeCopilotOpen(view.full?.wasOpen ?? view.open);
  }, [view, isMobile]);

  // Opening is always docked, from the rail's row, ⌘J, the pill, a question or the mic; closing forgets how it was.
  const setOpen = useCallback((open: boolean) => setView((current) => (current.open === open ? current : { open, layout: "docked" })), []);
  const toggle = useCallback(() => setView((current) => ({ open: !current.open, layout: "docked" })), []);
  const setLayout = useCallback(
    (layout: CopilotLayout) =>
      setView((current) => {
        if (layout === "docked") return { open: current.open, layout };
        return current.full?.at === pathname ? current : { open: true, layout, full: { at: pathname, wasOpen: current.open } };
      }),
    [pathname],
  );
  // Going to another page is asking to see it: the full view gives way, and the panel is again as it was before.
  if (view.full && view.full.at !== pathname) setView({ open: view.full.wasOpen, layout: "docked" });
  // On a phone the panel covers the page, docked or not.
  useEffect(() => {
    if (isMobile) setView((current) => (current.open && !current.full ? { open: false, layout: "docked" } : current));
  }, [pathname, isMobile]);
  const ask = useCallback((text: string, files: File[] = []) => {
    const prompt = text.trim();
    if (!prompt && files.length === 0) return;
    asked.current += 1;
    setQuestion({ id: asked.current, text: prompt, files });
    setView((current) => (current.open ? current : { open: true, layout: "docked" }));
  }, []);
  const startVoice = useCallback(() => {
    setView((current) => (current.open ? current : { open: true, layout: "docked" }));
    callStart();
  }, [callStart]);

  // A call is part of the conversation it is in: going to another one, or to a new one, ends it.
  const openConversation = useCallback(
    (id: string | null) => {
      callEnd();
      setConversationId(id);
    },
    [callEnd],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.key.toLowerCase() !== "j" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  const refresh = copilot.refresh;
  const send = useCallback<typeof apiFetch>(
    async (input, init) => {
      const response = await apiFetch(input, withScreen(init, screen.current));
      if (!response.body || !refresh.length) return response;
      const done = new TransformStream<Uint8Array, Uint8Array>({ flush: () => invalidateApi(...refresh) });
      return new Response(response.body.pipeThrough(done), { status: response.status, statusText: response.statusText, headers: response.headers });
    },
    [refresh],
  );

  const value = useMemo<CopilotValue>(
    () => ({
      agent,
      open: view.open,
      layout: view.layout,
      setOpen,
      toggle,
      setLayout,
      ask,
      startVoice: voice ? startVoice : undefined,
      conversationId,
      openConversation,
      adoptConversation: setConversationId,
    }),
    [agent, view, setOpen, toggle, setLayout, ask, voice, startVoice, conversationId, openConversation],
  );

  return (
    <CopilotContext.Provider value={value}>
      <CopilotVoiceContext.Provider value={voice}>
        <TimbalRuntimeProvider workforceId={agentId ?? ""} fetch={send} attachments={capabilities.files ? true : null} debug={false}>
          {question && agentId ? <FirstMessage key={question.id} text={question.text} files={question.files} onSent={() => setQuestion(null)} /> : null}
          <SpokenTurns call={call} />
          <RunStatusProvider open={view.open}>{children}</RunStatusProvider>
        </TimbalRuntimeProvider>
      </CopilotVoiceContext.Provider>
    </CopilotContext.Provider>
  );
}

/**
 * The run behind the closed panel (`copilotStatus`), read from the runtime
 * and shared by the pill, the phone's button and the rail's row. It keeps two
 * marks: the last answer that streamed here (so a conversation opened from
 * the history is never news) and the last one the person has seen settled,
 * in the open panel or put away from the pill. Nothing of it outlives a
 * reload: the runtime keeps no run state across one.
 */
function RunStatusProvider({ open, children }: { open: boolean; children: ReactNode }) {
  const { messages, isRunning } = useTimbalRuntime();
  const answer = readAnswer(messages);
  const [ranHere, setRanHere] = useState<string | null>(null);
  const [seen, setSeen] = useState<string | null>(null);
  // What was said on a call was heard: it is not news behind the closed panel.
  const id = answer && !isSpoken(answer.id) ? answer.id : null;
  // An answer ran here when it streamed while running, or when it came in as the next message after the person's own:
  // a request that fails before anything streams writes its one line after the run has stopped, sometimes within one render.
  const before = useRef({ count: messages.length, role: messages.at(-1)?.role });
  useEffect(() => {
    if (isRunning && id) setRanHere(id);
  }, [isRunning, id]);
  useEffect(() => {
    const previous = before.current;
    if (id && messages.length === previous.count + 1 && previous.role === "user") setRanHere(id);
    before.current = { count: messages.length, role: messages.at(-1)?.role };
  }, [messages, id]);
  useEffect(() => {
    if (open && !isRunning && id) setSeen(id);
  }, [open, isRunning, id]);

  const tool = answer?.tool ?? null;
  const writing = answer?.writing ?? false;
  const asked = answer?.question ?? null;
  const failed = answer?.failed ?? false;
  const status = useMemo(
    () => copilotStatus({ open, running: isRunning, answer: id ? { id, tool, writing, question: asked, failed } : null, ranHere, seen }),
    [open, isRunning, id, tool, writing, asked, failed, ranHere, seen],
  );
  const dismiss = useCallback(() => setSeen(id), [id]);
  const value = useMemo<CopilotStatusValue>(() => ({ status, dismiss }), [status, dismiss]);

  return <CopilotStatusContext.Provider value={value}>{children}</CopilotStatusContext.Provider>;
}

/** The same request with the screen added to the prompt the agent reads. */
function withScreen(init: RequestInit | undefined, screen: string): RequestInit | undefined {
  if (!screen || typeof init?.body !== "string") return init;
  try {
    const body = JSON.parse(init.body) as { prompt?: unknown };
    const note = words.agent.screen(screen);
    if (typeof body.prompt === "string") body.prompt = `${body.prompt}\n\n${note}`;
    else if (Array.isArray(body.prompt)) body.prompt = [...(body.prompt as unknown[]), { type: "text", text: note }];
    else return init;
    return { ...init, body: JSON.stringify(body) };
  } catch {
    return init;
  }
}
