import { useEffect } from "react";
import { useTimbalRuntime } from "@timbal-ai/timbal-react";

import { withSpoken } from "@/chat/voice/spoken";
import type { VoiceCallState } from "@/chat/voice/use-voice-call";

/**
 * Writes the call into the conversation as it is said, so a call is read, kept
 * and carried on like anything typed. Renders nothing. It is mounted with the
 * runtime and not with the panel: the words go in with the panel closed too.
 * While a typed answer streams it waits, since loading messages would cut it.
 */
export function SpokenTurns({ call }: { call: VoiceCallState }) {
  const runtime = useTimbalRuntime();
  const { turns, status } = call;
  const live = status === "ready" || status === "reconnecting";
  useEffect(() => {
    if (!live || runtime.isRunning) return;
    const next = withSpoken(runtime.messages, turns);
    if (next !== runtime.messages) runtime.loadMessages(next);
    // What was said is the trigger: the thread changing (a new chat clears it) must not write old turns again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turns, live, runtime.isRunning]);
  return null;
}
