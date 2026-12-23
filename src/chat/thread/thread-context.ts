import { createContext } from "react";

import type { VoiceCallState } from "@/chat/voice/use-voice-call";
import type { Transcribe } from "@/house/config";

/**
 * What the thread's slots need from the screen that mounts them. The runtime
 * renders the slots itself, so this is how `ChatThreadView` reaches them.
 */
export interface ThreadContextValue {
  /** The call the composer's mic starts. Leave it out where the agent takes no calls: the mic goes. */
  voice?: VoiceCallState;
  /** Speech to text for the composer's mic: the words land in the box, to edit before sending. The call then has a glyph of its own. */
  dictate?: Transcribe;
  /** The assistant's mark at the left of the composer's row of controls. */
  mark?: boolean;
  /** Who answers, for the call's status line. */
  agentName?: string;
  /** False where the thread takes no uploads: the attach button goes. */
  attachments?: boolean;
  /**
   * How an answer shows the tools it used. `summary` (the default) is one
   * quiet line per run of tools, with the steps one click away. `detail` is
   * one `ToolCall` card each, with what went in and what came back: for the
   * people who build and debug the agent.
   */
  toolCalls?: "summary" | "detail";
}

export const ThreadContext = createContext<ThreadContextValue>({});
