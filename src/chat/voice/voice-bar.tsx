import { useEffect, useState } from "react";

import type { VoiceCallErrorKind, VoiceCallState } from "@/chat/voice/use-voice-call";
import { VoiceLevel } from "@/chat/voice/voice-level";
import { Mic, MicOff, X } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { Tooltip } from "@/stacks/ui/tooltip";

const say = words.chat;
const ERROR_COPY: Record<VoiceCallErrorKind, string> = say.callErrors;
const ERROR_HELP: Partial<Record<VoiceCallErrorKind, string>> = say.callHelp;

/**
 * One neutral row: paper, a hairline, no tint. Its corner is the capsule of
 * the buttons inside plus the inset around them, so one line reads as a pill
 * and two lines keep the same soft corner.
 */
const FRAME = "flex min-h-12 w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-3xl border border-hairline bg-card py-2 pr-2 pl-4 text-sm";
/** What the row says. Below this width the controls drop to a line of their own instead of squeezing it. */
const WORDS = "min-w-44 flex-1";
const CONTROLS = "ml-auto flex shrink-0 items-center gap-1";

/** What the call is doing, in the words the bar shows and a screen reader hears. */
function statusText(call: VoiceCallState, agentName?: string) {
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

/** The time on the call as m:ss, once a second. Null until both sides are up. */
function useElapsed(startedAt: number | null) {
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

/**
 * A live voice call with the agent, as one quiet row above the composer: the
 * microphone's level, what is happening in words, the time on the call, mute
 * and end. The Timbal SDK's session (`useVoiceCall`) feeds it. A call that
 * failed is the same row: the sentence that says why, a retry when one can
 * help, and a cross to put it away. Draws nothing while no call is up.
 * Escape does not end the call; the End button does.
 *
 * @example
 * const call = useVoiceCall({ agentId: workforceId });
 * <VoiceBar call={call} agentName="Support" />
 */
export function VoiceBar({ call, agentName, className }: { call: VoiceCallState; agentName?: string; className?: string }) {
  const elapsed = useElapsed(call.startedAt);
  if (call.status === "idle") return null;

  if (call.status === "error") {
    const kind = call.error?.kind ?? "generic";
    const help = ERROR_HELP[kind];
    const retry = kind !== "unsupported" && kind !== "unavailable";
    return (
      <div data-slot="voice-call" role="alert" className={cn(FRAME, className)}>
        <div className={WORDS}>
          <p className="font-medium text-pretty text-ink">{ERROR_COPY[kind]}</p>
          {help ? <p className="text-pretty text-ink-secondary">{help}</p> : null}
        </div>
        <div className={CONTROLS}>
          {retry ? (
            <Button variant="secondary" size="sm" onClick={call.start}>
              {say.tryAgain}
            </Button>
          ) : null}
          <Tooltip content={say.dismiss}>
            <IconButton size="sm" aria-label={say.dismiss} onClick={call.dismissError}>
              <X />
            </IconButton>
          </Tooltip>
        </div>
      </div>
    );
  }

  const live = call.status === "ready";
  const text = statusText(call, agentName);
  // While waiting, the status already names who is being waited for.
  const name = call.status === "initializing" ? undefined : agentName;
  const lastTurn = call.turns[call.turns.length - 1];

  return (
    <div data-slot="voice-call" role="group" aria-label={agentName ? say.callWith(agentName) : say.call} aria-busy={!live} className={cn(FRAME, className)}>
      <div className={cn(WORDS, "flex items-center gap-3")}>
        <VoiceLevel level={call.level} active={live && !call.muted} />
        <div className="min-w-0 flex-1">
          {/* One line. The status keeps its words; a name with no room left drops to a second line that is not shown. */}
          <p className="flex h-5.5 flex-wrap items-baseline gap-x-2 overflow-hidden">
            <span key={text} data-slot="text-swap" className="max-w-full truncate font-medium text-ink">
              {text}
            </span>
            {name ? <span className="min-w-16 flex-1 truncate text-ink-tertiary">{name}</span> : null}
          </p>
          {lastTurn ? <p className="truncate text-ink-tertiary">{lastTurn.text}</p> : null}
          <span role="status" className="sr-only">
            {text}
          </span>
        </div>
      </div>
      <div className={CONTROLS}>
        {elapsed ? (
          <span role="timer" aria-label={say.callTime(elapsed)} className="mr-1 text-ink-tertiary tabular-nums">
            {elapsed}
          </span>
        ) : null}
        {call.audioBlocked ? (
          <Button variant="secondary" size="sm" onClick={call.resumeAudio}>
            {say.enableAudio}
          </Button>
        ) : null}
        {live ? (
          <Tooltip content={call.muted ? say.unmute : say.mute}>
            <IconButton variant={call.muted ? "soft" : "ghost"} size="sm" aria-label={say.muteMic} aria-pressed={call.muted} onClick={call.toggleMute}>
              {call.muted ? <MicOff /> : <Mic />}
            </IconButton>
          </Tooltip>
        ) : null}
        <Button variant="secondary" size="sm" className="text-destructive!" onClick={call.end}>
          {live || call.status === "reconnecting" ? say.end : say.cancel}
        </Button>
      </div>
    </div>
  );
}
