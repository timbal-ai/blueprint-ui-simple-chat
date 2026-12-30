import { useCallback, useEffect, useRef, useState } from "react";
import type { LiveKitVoiceSession, LiveKitVoiceStatus, VoiceSessionConnection } from "@timbal-ai/timbal-sdk/voice/livekit";

import { apiFetch } from "@/lib/api/request";

/** Where a call stands. `initializing` is the agent's side joining; `ready` is the SDK's word that both sides are up. */
export type VoiceCallStatus = "idle" | "connecting" | "initializing" | "ready" | "reconnecting" | "error";

/**
 * Why a call failed, so the block can say something useful:
 *   unsupported  the browser has no microphone API
 *   unavailable  this agent takes no voice calls (the backend answered 404 or 409)
 *   mic          the microphone was refused, is missing or is held by another app
 *   start        the agent's side did not come up
 *   dropped      a call that was up lost its connection
 *   generic      anything else
 */
export type VoiceCallErrorKind = "unsupported" | "unavailable" | "mic" | "start" | "dropped" | "generic";

export interface VoiceCallError {
  kind: VoiceCallErrorKind;
  /** What the SDK or the browser said, for the console and for support. */
  detail: string;
}

/** The agent's coarse state during a call, as the SDK reports it. */
export type VoiceCallMode = "listening" | "thinking" | "speaking";

export interface VoiceTurn {
  id: number;
  role: "user" | "agent";
  text: string;
  /** False while it is still being said. */
  final: boolean;
  /** The run behind an agent's turn, once it is whole: a typed message carries on from it. A greeting has none. */
  runId?: string;
}

export interface VoiceCallState {
  status: VoiceCallStatus;
  error: VoiceCallError | null;
  mode: VoiceCallMode;
  muted: boolean;
  /** The browser is holding the agent's audio until a click. */
  audioBlocked: boolean;
  /** What was said so far, oldest first. */
  turns: VoiceTurn[];
  /** When the call became ready, as a timestamp. */
  startedAt: number | null;
  start: () => void;
  end: () => void;
  toggleMute: () => void;
  /** Call from a click: lets the browser play the agent's audio. */
  resumeAudio: () => void;
  dismissError: () => void;
  /** The level right now of whoever is speaking, the agent or the person, 0 to 1. Read it in an animation frame. */
  level: () => number;
}

export interface UseVoiceCallOptions {
  /** The agent to call. */
  agentId: string;
  /**
   * Fetches the call's connection material. Defaults to the API blueprint's
   * authenticated route; the platform's credentials never reach the browser.
   */
  connect?: (signal: AbortSignal) => Promise<VoiceSessionConnection | Response>;
}

const MIC_ERRORS = new Set(["NotAllowedError", "NotFoundError", "NotReadableError", "OverconstrainedError", "SecurityError"]);
const MAX_TURNS = 40;

function classify(error: unknown, { status, connected }: { status: number | null; connected: boolean }): VoiceCallErrorKind {
  if (status === 404 || status === 409) return "unavailable";
  if (status !== null && status >= 500) return "start";
  const name = (error as { name?: string } | null)?.name ?? "";
  if (MIC_ERRORS.has(name)) return "mic";
  const message = error instanceof Error ? error.message : String(error);
  if (/could not start|did not become ready|startup timed out/i.test(message)) return "start";
  if (connected || /disconnected|connection (failed|dropped)/i.test(message)) return "dropped";
  return "generic";
}

/**
 * A voice call with an agent on the Timbal SDK's `LiveKitVoiceSession`. The
 * SDK owns the media and Timbal's event stream; this hook turns its callbacks
 * into state a component can draw, and makes sure a call never outlives the
 * component that started it.
 */
export function useVoiceCall({ agentId, connect }: UseVoiceCallOptions): VoiceCallState {
  const [status, setStatus] = useState<VoiceCallStatus>("idle");
  const [error, setError] = useState<VoiceCallError | null>(null);
  const [mode, setMode] = useState<VoiceCallMode>("listening");
  const [muted, setMuted] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [startedAt, setStartedAt] = useState<number | null>(null);

  const sessionRef = useRef<LiveKitVoiceSession | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const connectedRef = useRef(false);
  const turnId = useRef(0);

  const release = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    sessionRef.current?.end();
    sessionRef.current = null;
    connectedRef.current = false;
  }, []);

  const end = useCallback(() => {
    release();
    setStatus("idle");
    setError(null);
    setStartedAt(null);
    setAudioBlocked(false);
    setMuted(false);
  }, [release]);

  const start = useCallback(() => {
    // One call at a time: a second press while one is starting or up does nothing.
    if (controllerRef.current) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      setError({ kind: "unsupported", detail: "navigator.mediaDevices.getUserMedia is not available" });
      setStatus("error");
      return;
    }

    const controller = new AbortController();
    controllerRef.current = controller;
    const live = () => controllerRef.current === controller && !controller.signal.aborted;
    let responseStatus: number | null = null;

    const fail = (reason: unknown) => {
      if (!live()) return;
      const detail = reason instanceof Error ? reason.message : String(reason);
      console.error("[voice] call failed:", detail, reason);
      const kind = classify(reason, { status: responseStatus, connected: connectedRef.current });
      release();
      setError({ kind, detail });
      setStatus("error");
      setStartedAt(null);
    };

    const onStatus = (next: LiveKitVoiceStatus) => {
      if (!live()) return;
      if (next === "error") return; // `onError` carries the reason.
      if (next === "ended") return end();
      if (next === "ready" && !connectedRef.current) {
        connectedRef.current = true;
        setStartedAt(Date.now());
      }
      setStatus(next);
    };

    setStatus("connecting");
    setError(null);
    setTurns([]);
    setMode("listening");
    setMuted(false);
    setAudioBlocked(false);

    const request =
      connect ??
      ((signal: AbortSignal) => apiFetch(`/api/workforce/${encodeURIComponent(agentId)}/voice/session`, { method: "POST", signal }));

    // The voice client is loaded on the first call, not with the page.
    import("@timbal-ai/timbal-sdk/voice/livekit")
      .then(({ LiveKitVoiceSession: Session }) =>
        Session.start({
          signal: controller.signal,
          connect: async (signal) => {
            const result = await request(signal);
            if (result instanceof Response && !result.ok) responseStatus = result.status;
            return result;
          },
          onStatus,
          onMode: (next) => live() && setMode(next),
          onAudioBlocked: () => live() && setAudioBlocked(true),
          onError: fail,
          onUserTranscript: ({ text, final, replace }) => {
            if (!live()) return;
            setTurns((previous) => {
              const last = previous[previous.length - 1];
              // A partial keeps rewriting the turn being said; `replace` rewrites the one just committed.
              const rewrite = last?.role === "user" && (!last.final || replace);
              const turn: VoiceTurn = { id: rewrite ? last.id : ++turnId.current, role: "user", text, final };
              return [...(rewrite ? previous.slice(0, -1) : previous), turn].slice(-MAX_TURNS);
            });
          },
          onAgentText: ({ delta, done, runId }) => {
            if (!live()) return;
            setTurns((previous) => {
              const last = previous[previous.length - 1];
              const open = last?.role === "agent" && !last.final;
              // The end of a turn the person cut short comes after the cut: it only brings its run.
              if (!open && !delta) return done && runId && last?.role === "agent" ? [...previous.slice(0, -1), { ...last, runId }] : previous;
              const turn: VoiceTurn = {
                id: open ? last.id : ++turnId.current,
                role: "agent",
                text: `${open ? last.text : ""}${delta ?? ""}`,
                final: Boolean(done),
                ...(runId && { runId }),
              };
              return [...(open ? previous.slice(0, -1) : previous), turn].slice(-MAX_TURNS);
            });
          },
          // The caller spoke over the agent: keep only what was actually heard.
          onInterrupted: ({ heardText }) => {
            if (!live()) return;
            setTurns((previous) => {
              const last = previous[previous.length - 1];
              if (last?.role !== "agent") return previous;
              return [...previous.slice(0, -1), { ...last, text: heardText ?? last.text, final: true }];
            });
          },
        }),
      )
      .then((session) => {
        if (!live()) return session.end();
        sessionRef.current = session;
        setMuted(session.muted);
        setAudioBlocked(session.audioBlocked);
      })
      .catch(fail);
  }, [agentId, connect, end, release]);

  const toggleMute = useCallback(() => {
    const session = sessionRef.current;
    if (!session) return;
    session
      .setMuted(!session.muted)
      .then(() => setMuted(session.muted))
      .catch((reason: unknown) => console.error("[voice] could not change the microphone", reason));
  }, []);

  const resumeAudio = useCallback(() => {
    const session = sessionRef.current;
    if (!session) return;
    session
      .resumeAudio()
      .then(() => setAudioBlocked(session.audioBlocked))
      .catch((reason: unknown) => console.error("[voice] audio is still blocked", reason));
  }, []);

  const dismissError = useCallback(() => {
    setError(null);
    setStatus("idle");
  }, []);

  const level = useCallback(() => {
    const session = sessionRef.current;
    if (!session) return 0;
    return session.mode === "speaking" ? session.outputVolume : session.inputVolume;
  }, []);

  // A call never outlives the component: abort a pending start, end a live call.
  useEffect(() => release, [release]);

  return { status, error, mode, muted, audioBlocked, turns, startedAt, start, end, toggleMute, resumeAudio, dismissError, level };
}
