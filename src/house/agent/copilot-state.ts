import { createContext, useContext } from "react";

import type { VoiceCallState } from "@/chat/voice/use-voice-call";
import { storageKey } from "@/lib/storage";

/**
 * How the open copilot sits: `docked` is a column of the layout at the right
 * of the page (below `lg`, a full-screen sheet), `full` takes the whole page
 * area, the rail stays.
 */
export type CopilotLayout = "docked" | "full";

/** The agent the copilot talks to: named in the config, or the first one the API lists. */
export interface CopilotAgent {
  id: string | null;
  /** The API's list of agents is on its way. */
  loading: boolean;
  /** The API's list of agents could not be read; `retry` reads it again. */
  error: Error | null;
  retry: () => void;
}

export interface CopilotValue {
  agent: CopilotAgent;
  /** The panel is showing (docked, full, or, below `lg`, as a sheet). */
  open: boolean;
  /** How it sits now. It opens `docked`; `full` is what its own expand button (or `/chat`) makes it, until the person goes to another page. */
  layout: CopilotLayout;
  setOpen: (open: boolean) => void;
  /** The rail's row, ⌘J and the pill: open the panel docked, or close it when it is open. */
  toggle: () => void;
  /** Expand (opening it if it was closed) or collapse. `full` holds on this address only: leaving it brings the panel back as it was. */
  setLayout: (layout: CopilotLayout) => void;
  /**
   * Open the copilot and send it a question from any screen ("Why is this
   * order late?"). The agent is told which screen it comes from; put the
   * record's own facts (its id, its name) in the question.
   */
  ask: (question: string, files?: File[]) => void;
  /** Open the panel and start a voice call. Undefined where the mic cannot work. */
  startVoice?: () => void;
  /** The conversation the thread holds: its root run's id, once it has one. Null for a new one with no reply yet. */
  conversationId: string | null;
  /** Open an earlier conversation in the thread, or start a new one (`null`). */
  openConversation: (id: string | null) => void;
  /** The thread got its id with the first reply. */
  adoptConversation: (id: string | null) => void;
}

export const CopilotContext = createContext<CopilotValue | null>(null);

/** The copilot, from any screen under `CopilotProvider`. */
export function useCopilot(): CopilotValue {
  const value = useContext(CopilotContext);
  if (!value) throw new Error("useCopilot must be used inside <CopilotProvider>");
  return value;
}

/** The copilot where there may be none (`config.copilot` is `null`): the search, the rail. */
export function useOptionalCopilot(): CopilotValue | null {
  return useContext(CopilotContext);
}

/**
 * The copilot's voice call, kept apart from `CopilotValue` so a screen that
 * only asks a question is not drawn again for every change of a call. Null
 * where voice is off.
 */
export const CopilotVoiceContext = createContext<VoiceCallState | null>(null);

export function useCopilotVoice(): VoiceCallState | null {
  return useContext(CopilotVoiceContext);
}

const STORAGE_KEY = storageKey("copilot");

/** Whether the panel was open, kept between reloads; the layout never is. Storage can be blocked: it then starts closed. */
export function readCopilotOpen(): boolean {
  try {
    return (JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") as { open?: unknown }).open === true;
  } catch {
    return false;
  }
}

export function storeCopilotOpen(open: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ open }));
  } catch {
    // Storage blocked: the choice still holds for this page view.
  }
}
