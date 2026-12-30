import { useMemo } from "react";

import type { VoiceCallState } from "@/chat/voice/use-voice-call";
import type { LiveVoice } from "@/house/conversation/live-lanes";
import { words } from "@/house/locale";

const you = words.chat.you;

/** A call as `LiveLanes` draws it: the person's lane, the agent's, and whose turn it is. Nobody's while it connects or thinks. */
export function useLiveVoice({ level, mode, muted, status }: VoiceCallState, name: string): LiveVoice {
  return useMemo(() => {
    const listening = muted ? undefined : you;
    const speaking = status !== "ready" || mode === "thinking" ? undefined : mode === "speaking" ? name : listening;
    return { speakers: [you, name], speaking, level };
  }, [level, mode, muted, status, name]);
}
