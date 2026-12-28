import { callFailure, callStatusText, useElapsed } from "@/chat/voice/call-status";
import type { VoiceCallState } from "@/chat/voice/use-voice-call";
import { VoiceLevel } from "@/chat/voice/voice-level";
import { Mic, MicOff, X } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { Tooltip } from "@/stacks/ui/tooltip";

const say = words.chat;

/**
 * One neutral row: paper, a hairline, no tint. Its corner is the capsule of
 * the buttons inside plus the inset around them, so one line reads as a pill
 * and two lines keep the same soft corner.
 */
const FRAME = "flex min-h-12 w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-(--float-radius) border border-hairline bg-card py-2 pr-2 pl-4 text-sm";
/** What the row says. Below this width the controls drop to a line of their own instead of squeezing it. */
const WORDS = "min-w-44 flex-1";
const CONTROLS = "ml-auto flex shrink-0 items-center gap-1";

/**
 * A live voice call with the agent, as one quiet row above the composer: the
 * voice's level, what is happening in words, the time on the call, mute
 * and end. The Timbal SDK's session (`useVoiceCall`) feeds it. A call that
 * failed is the same row: the sentence that says why, a retry when one can
 * help, and a cross to put it away. Draws nothing while no call is up.
 * Escape does not end the call; the End button does. With the copilot's panel
 * closed the call goes on in its pill (`PillCall`).
 *
 * @example
 * const call = useVoiceCall({ agentId: workforceId });
 * <VoiceBar call={call} agentName="Support" />
 */
export function VoiceBar({ call, agentName, className }: { call: VoiceCallState; agentName?: string; className?: string }) {
  const elapsed = useElapsed(call.startedAt);
  if (call.status === "idle") return null;

  if (call.status === "error") {
    const { line, help, retry } = callFailure(call);
    return (
      <div data-slot="voice-call" role="alert" className={cn(FRAME, className)}>
        <div className={WORDS}>
          <p className="font-medium text-pretty text-ink">{line}</p>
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
  const text = callStatusText(call, agentName);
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
