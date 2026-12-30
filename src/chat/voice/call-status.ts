import { useEffect, useState } from "react";

import type { VoiceCallErrorKind, VoiceCallState } from "@/chat/voice/use-voice-call";
import { words } from "@/house/locale";

const say = words.chat;
const HELP: Partial<Record<VoiceCallErrorKind, string>> = say.callHelp;

/** A call is starting, up or has just failed: there is something to show, wherever the person is. */
export const inCall = (call: VoiceCallState | null | undefined): call is VoiceCallState => Boolean(call) && call!.status !== "idle";

/** One is starting or up: the microphone is, or is about to be, open. */
export const onLine = (call: VoiceCallState | null | undefined): call is VoiceCallState => inCall(call) && call.status !== "error";

/** What the call is doing, in the words the bar and the pill show. Empty with no call, and for one that failed (`callFailure`). */
export function callStatusText(call: VoiceCallState, agentName?: string) {
  if (call.status === "connecting") return say.connecting;
  if (call.status === "initializing") return agentName ? say.waitingFor(agentName) : say.waitingAgent;
  if (call.status === "reconnecting") return say.reconnecting;
  if (call.status !== "ready") return "";
  if (call.audioBlocked) return say.audioBlocked;
  if (call.muted) return say.muted;
  if (call.mode === "speaking") return say.speaking;
  if (call.mode === "thinking") return say.thinking;
  // Nothing said yet and the agent does not speak first: say what to do.
  return call.turns.length === 0 ? say.ready : say.listening;
}

/** Why a call failed, what helps, and whether trying again can. */
export function callFailure(call: VoiceCallState): { line: string; help?: string; retry: boolean } {
  const kind = call.error?.kind ?? "generic";
  return { line: say.callErrors[kind], help: HELP[kind], retry: kind !== "unsupported" && kind !== "unavailable" };
}

/**
 * What a screen reader hears of a call behind the closed panel: that it is
 * on, and what stops it. Whose turn it is stays unsaid, since a voice reading
 * "Listening" would talk over the call itself.
 */
export function callHeard(call: VoiceCallState, agentName: string) {
  if (call.status === "error") {
    const { line, help } = callFailure(call);
    return help ? `${line}. ${help}` : line;
  }
  if (call.status !== "ready" || call.audioBlocked || call.muted) return callStatusText(call, agentName);
  return say.callWith(agentName);
}

/** The time on the call as m:ss, once a second. Null until both sides are up. */
export function useElapsed(startedAt: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (startedAt === null) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [startedAt]);
  if (startedAt === null) return null;
  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
