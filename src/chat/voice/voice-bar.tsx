import { callFailure, callStatusText, useElapsed } from "@/chat/voice/call-status";
import { useLiveVoice } from "@/chat/voice/use-live-voice";
import type { VoiceCallState } from "@/chat/voice/use-voice-call";
import { LiveLanes } from "@/house/conversation/live-lanes";
import { Mic, MicOff, X } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { Tooltip } from "@/stacks/ui/tooltip";

const say = words.chat;

export interface VoiceBarProps {
  call: VoiceCallState;
  /** Who answers, as its lane is named. */
  agentName?: string;
  className?: string;
}

/**
 * A voice call at the foot of the conversation, in the composer's place and on
 * its card: both voices as they sound, a lane each, what is happening in a
 * word, the time, mute and end. What is said is not here: it goes into the
 * thread above as it is said (`SpokenTurns`). The Timbal SDK's session
 * (`useVoiceCall`) feeds it. A call that failed is one row over the composer,
 * which is back: the sentence that says why, a retry when one can help, and a
 * cross to put it away. Draws nothing while no call is up. Escape does not end
 * the call; the End button does. With the copilot's panel closed the call goes
 * on in its pill (`PillCall`).
 *
 * @example
 * const call = useVoiceCall({ agentId: workforceId });
 * <VoiceBar call={call} agentName="Support" />
 */
export function VoiceBar({ call, ...props }: VoiceBarProps) {
  if (call.status === "idle") return null;
  return call.status === "error" ? <FailedCall call={call} className={props.className} /> : <LiveCall call={call} {...props} />;
}

function LiveCall({ call, agentName = say.agent, className }: VoiceBarProps) {
  const elapsed = useElapsed(call.startedAt);
  const voice = useLiveVoice(call, agentName);
  const live = call.status === "ready";
  const up = live || call.status === "reconnecting";
  const text = callStatusText(call, agentName);
  return (
    <section data-slot="voice-call" tabIndex={-1} aria-label={say.callWith(agentName)} aria-busy={!live} className={cn("voice-card w-full bg-card text-body text-ink outline-none", className)}>
      <LiveLanes voice={voice} active={live} />
      <div className="mt-3 flex items-center gap-1">
        <p className="flex min-w-0 flex-1 items-baseline gap-2">
          <span key={text} data-slot="text-swap" className="truncate font-medium">
            {text}
          </span>
          {elapsed ? (
            <span role="timer" aria-label={say.callTime(elapsed)} className="shrink-0 text-ink-tertiary tabular-nums">
              {elapsed}
            </span>
          ) : null}
        </p>
        <span role="status" className="sr-only">
          {text}
        </span>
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
        {/* Until somebody answers there is no call to end. */}
        <Button variant={up ? "destructive" : "secondary"} size="sm" onClick={call.end}>
          {up ? say.end : say.cancel}
        </Button>
      </div>
    </section>
  );
}

function FailedCall({ call, className }: { call: VoiceCallState; className?: string }) {
  const { line, help, retry } = callFailure(call);
  return (
    <div
      data-slot="voice-call"
      role="alert"
      // Its corner is the capsule of the buttons inside plus the inset around them, so one line reads as a pill and two keep the same soft corner.
      className={cn("flex min-h-12 w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-(--float-radius) border border-hairline bg-card py-2 pr-2 pl-4 text-sm", className)}
    >
      {/* Below this width the controls drop to a line of their own instead of squeezing the words. */}
      <div className="min-w-44 flex-1">
        <p className="font-medium text-pretty text-ink">{line}</p>
        {help ? <p className="text-pretty text-ink-secondary">{help}</p> : null}
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-1">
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
