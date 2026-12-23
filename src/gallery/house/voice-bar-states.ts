import type { VoiceCallErrorKind, VoiceCallState, VoiceTurn } from "@/chat/voice/use-voice-call";

/** Who answers in every sample. */
export const VOICE_AGENT = "Support agent";

const noop = () => undefined;

const ASKED: VoiceTurn = { id: 1, role: "user", text: "Where is my order?", final: true };
const ANSWER: VoiceTurn = { id: 2, role: "agent", text: "Order 2041 left the warehouse this morning and arrives on Thursday, before noon.", final: false };
const ASKING: VoiceTurn = { id: 3, role: "user", text: "Can it go to the office instead", final: false };

/**
 * A call's state written by hand. No session, no audio: it exists so every
 * face of the bar can be looked at without a live agent. The level is a
 * drawn wave, not a microphone, and the buttons do nothing.
 */
function simulated(patch: Partial<VoiceCallState>): VoiceCallState {
  return {
    status: "ready",
    error: null,
    mode: "listening",
    muted: false,
    audioBlocked: false,
    turns: [],
    startedAt: Date.now() - 83_000,
    start: noop,
    end: noop,
    toggleMute: noop,
    resumeAudio: noop,
    dismissError: noop,
    level: () => 0.22 + 0.2 * Math.sin(Date.now() / 180),
    ...patch,
  };
}

const failed = (kind: VoiceCallErrorKind, detail: string) => simulated({ status: "error", error: { kind, detail }, startedAt: null });

export interface VoiceSample {
  id: string;
  /** What the state is, in one line. */
  caption: string;
  call: VoiceCallState;
}

/** The call while it is starting or up. */
export const CALL_SAMPLES: VoiceSample[] = [
  { id: "connecting", caption: "Connecting: the call is being set up", call: simulated({ status: "connecting", startedAt: null }) },
  { id: "initializing", caption: "Waiting for the agent to join", call: simulated({ status: "initializing", startedAt: null }) },
  { id: "ready", caption: "Ready: both sides up, nothing said yet", call: simulated({}) },
  { id: "speaking", caption: "The agent speaking, with what it says", call: simulated({ mode: "speaking", turns: [ASKED, ANSWER] }) },
  { id: "listening", caption: "Listening, with what the person says", call: simulated({ turns: [ASKED, { ...ANSWER, final: true }, ASKING] }) },
  { id: "thinking", caption: "Thinking, after the person stopped", call: simulated({ mode: "thinking", turns: [ASKED] }) },
  { id: "muted", caption: "Muted: the meter rests", call: simulated({ muted: true, turns: [ASKED] }) },
  { id: "blocked", caption: "Audio blocked until a click", call: simulated({ audioBlocked: true }) },
  { id: "reconnecting", caption: "Reconnecting after a drop", call: simulated({ status: "reconnecting", turns: [ASKED] }) },
];

/** A call that failed: why, and a retry when one can help. */
export const FAILED_SAMPLES: VoiceSample[] = [
  { id: "error-mic", caption: "The microphone was refused", call: failed("mic", "NotAllowedError") },
  { id: "error-unavailable", caption: "Not set up for this agent: no retry", call: failed("unavailable", "404") },
  { id: "error-start", caption: "The agent did not join", call: failed("start", "Voice startup timed out") },
  { id: "error-dropped", caption: "The call dropped", call: failed("dropped", "Voice room disconnected") },
];
