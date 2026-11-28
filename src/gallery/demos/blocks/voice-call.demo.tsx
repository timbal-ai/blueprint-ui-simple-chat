import { useEffect } from "react";

import { useVoiceCall, type VoiceCallState, type VoiceTurn } from "@/blocks/voice-call/use-voice-call";
import { VoiceCall, VoiceCallBar } from "@/blocks/voice-call/voice-call";
import type { Demo } from "@/gallery/demo";

/** A real call attempt, started on mount, so the state the backend really answers with is on screen. */
function RealAttempt() {
  const call = useVoiceCall({ agentId: "support" });
  const { start } = call;
  useEffect(() => start(), [start]);
  return <VoiceCallBar call={call} agentName="Support agent" />;
}

const noop = () => {};
const TURNS: VoiceTurn[] = [
  { id: 1, role: "user", text: "Where is my order?", final: true },
  { id: 2, role: "agent", text: "Order 2041 left the warehouse this morning and arrives on Thursday.", final: false },
];

/**
 * A call's state written by hand. No session, no audio: it exists so every
 * face of the bar can be looked at without a live agent. The level is a
 * drawn wave, not a microphone.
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

const face = (id: string, label: string, patch: Partial<VoiceCallState>) => ({
  id,
  label: `Simulated · ${label}`,
  render: () => (
    <div className="max-w-xl">
      <VoiceCallBar call={simulated(patch)} agentName="Support agent" />
    </div>
  ),
});

const demo: Demo = {
  title: "VoiceCall",
  summary: "Talk to an agent by voice from the browser, on the Timbal SDK's LiveKit session.",
  states: [
    { id: "idle", label: "Idle: press to call (a real attempt against the backend)", render: () => <div className="max-w-xl"><VoiceCall agentId="support" agentName="Support agent" /></div> },
    { id: "unavailable", label: "Real · an attempt started on load: what this browser and this backend answer", render: () => <div className="max-w-xl"><RealAttempt /></div> },
    face("connecting", "connecting", { status: "connecting", startedAt: null }),
    face("initializing", "waiting for the agent", { status: "initializing", startedAt: null }),
    face("ready", "ready, nothing said yet", {}),
    face("speaking", "the agent speaking, with what was said", { mode: "speaking", turns: TURNS }),
    face("muted", "muted", { muted: true, turns: TURNS.slice(0, 1) }),
    face("blocked", "the browser is holding the audio", { audioBlocked: true }),
    face("reconnecting", "reconnecting", { status: "reconnecting", turns: TURNS.slice(0, 1) }),
    face("error-mic", "microphone refused", { status: "error", error: { kind: "mic", detail: "NotAllowedError" }, startedAt: null }),
    face("error-start", "the agent did not join", { status: "error", error: { kind: "start", detail: "Voice startup timed out" }, startedAt: null }),
    face("error-dropped", "the call dropped", { status: "error", error: { kind: "dropped", detail: "Voice room disconnected" }, startedAt: null }),
  ],
};

export default demo;
