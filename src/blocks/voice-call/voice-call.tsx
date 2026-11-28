import { useEffect, useState } from "react";

import { useVoiceCall, type UseVoiceCallOptions, type VoiceCallErrorKind, type VoiceCallState } from "@/blocks/voice-call/use-voice-call";
import { VoiceLevel } from "@/blocks/voice-call/voice-level";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { AudioLines, Mic, MicOff, X } from "@/ui/icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/tooltip";

const ERROR_COPY: Record<VoiceCallErrorKind, string> = {
  unsupported: "This browser cannot make voice calls. Try a current version of Chrome, Edge, Safari or Firefox.",
  unavailable: "Voice calls are not set up for this agent.",
  mic: "The microphone is blocked. Allow it for this site from the address bar, then try again.",
  start: "The agent could not join the call. Try again in a moment.",
  dropped: "The call lost its connection.",
  generic: "The call could not start.",
};

/** What the call is doing, in the words the bar shows and a screen reader hears. */
function statusText(call: VoiceCallState) {
  if (call.status === "connecting") return "Connecting…";
  if (call.status === "initializing") return "Waiting for the agent…";
  if (call.status === "reconnecting") return "Reconnecting…";
  if (call.status !== "ready") return "";
  if (call.audioBlocked) return "Audio is blocked";
  if (call.muted) return "Muted";
  if (call.mode === "speaking") return "Speaking";
  if (call.mode === "thinking") return "Thinking";
  // Nothing said yet and the agent does not speak first: say what to do.
  return call.turns.length === 0 ? "Ready — start speaking" : "Listening";
}

function useElapsed(startedAt: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (startedAt === null) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [startedAt]);
  if (startedAt === null) return null;
  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export interface VoiceCallButtonProps {
  call: VoiceCallState;
  /** A word beside the icon. Leave it out for the round icon button a composer takes. */
  label?: string;
  className?: string;
}

/** Starts a call. Off while one is starting or up: the bar ends it. */
export function VoiceCallButton({ call, label, className }: VoiceCallButtonProps) {
  const busy = call.status !== "idle" && call.status !== "error";
  if (label) {
    return (
      <Button onClick={call.start} disabled={busy} className={className}>
        <AudioLines />
        {label}
      </Button>
    );
  }
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" iconOnly round aria-label="Start voice call" disabled={busy} onClick={call.start} className={cn("text-ink-secondary", className)}>
          <AudioLines className="size-[18px]" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="top">Start voice call</TooltipContent>
    </Tooltip>
  );
}

export interface VoiceCallBarProps {
  call: VoiceCallState;
  /** Who is on the other end, shown beside the status. */
  agentName?: string;
  className?: string;
}

/**
 * The call while it is starting, up or failed: the microphone's level, what
 * is happening, the elapsed time, mute and end. Draws nothing while idle.
 * Escape does not end the call; the End button does.
 */
export function VoiceCallBar({ call, agentName, className }: VoiceCallBarProps) {
  const elapsed = useElapsed(call.startedAt);
  if (call.status === "idle") return null;
  const frame = cn("flex min-h-12 w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-hairline bg-card px-3 py-2 text-sm", className);

  if (call.status === "error" && call.error) {
    return (
      <div data-slot="voice-call" role="alert" className={frame}>
        <p className="min-w-0 flex-1 text-pretty text-ink">{ERROR_COPY[call.error.kind]}</p>
        {call.error.kind === "unsupported" || call.error.kind === "unavailable" ? null : (
          <Button size="sm" onClick={call.start}>
            Try again
          </Button>
        )}
        <Button variant="ghost" size="sm" iconOnly aria-label="Dismiss" onClick={call.dismissError}>
          <X />
        </Button>
      </div>
    );
  }

  const live = call.status === "ready";
  const text = statusText(call);
  const lastTurn = call.turns[call.turns.length - 1];

  return (
    <div data-slot="voice-call" role="group" aria-label={agentName ? `Voice call with ${agentName}` : "Voice call"} aria-busy={!live} className={frame}>
      <VoiceLevel level={call.level} active={live && !call.muted} />
      <div className="min-w-0 flex-1">
        <p className="flex items-baseline gap-2">
          <span key={text} data-slot="text-swap" className="font-medium text-ink">
            {text}
          </span>
          {agentName ? <span className="truncate text-ink-tertiary">{agentName}</span> : null}
        </p>
        {lastTurn ? <p className="truncate text-ink-tertiary">{lastTurn.text}</p> : null}
        <span role="status" className="sr-only">
          {text}
        </span>
      </div>
      {elapsed ? <span className="text-ink-tertiary tabular-nums">{elapsed}</span> : null}
      {call.audioBlocked ? (
        <Button size="sm" onClick={call.resumeAudio}>
          Enable audio
        </Button>
      ) : null}
      {live ? (
        <Button variant="ghost" size="sm" iconOnly aria-label="Mute microphone" aria-pressed={call.muted} onClick={call.toggleMute}>
          {call.muted ? <MicOff /> : <Mic />}
        </Button>
      ) : null}
      <Button variant="danger" size="sm" onClick={call.end}>
        {live || call.status === "reconnecting" ? "End" : "Cancel"}
      </Button>
    </div>
  );
}

export interface VoiceCallProps {
  /** The agent to call: a workforce id. */
  agentId: string;
  /** Replaces how the call's connection is fetched. Leave it out: the default is the backend's `/api/workforce/:id/voice/session`. */
  connect?: UseVoiceCallOptions["connect"];
  /** Who answers, shown in the call bar. */
  agentName?: string;
  /** The idle button's label. */
  label?: string;
  className?: string;
}

/**
 * Talk to an agent by voice from the browser: a button that becomes the call
 * bar. The session is the Timbal SDK's (`LiveKitVoiceSession`): it publishes
 * the microphone, plays the agent and reports when both sides are ready; the
 * agent keeps its own voice settings. The call ends with its End button or
 * when the block leaves the screen.
 *
 * In a chat, split it: `useVoiceCall`, `VoiceCallButton` in the thread's
 * `composerActions` and `VoiceCallBar` in its `composerBanner`.
 *
 * @avoid Building a call on `livekit-client` or SDP offers by hand, or
 *   showing "connected" before the SDK says `ready`.
 * @example
 * <VoiceCall agentId={workforceId} agentName="Support" />
 */
export function VoiceCall({ agentName, label = "Start voice call", className, ...options }: VoiceCallProps) {
  const call = useVoiceCall(options);
  return call.status === "idle" ? <VoiceCallButton call={call} label={label} className={className} /> : <VoiceCallBar call={call} agentName={agentName} className={className} />;
}
