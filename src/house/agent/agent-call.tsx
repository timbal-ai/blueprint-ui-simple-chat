import { useMemo } from "react";

import { callFailure, callStatusText, inCall } from "@/chat/voice/call-status";
import { useVoiceCall, type VoiceCallState } from "@/chat/voice/use-voice-call";
import { CallPanel } from "@/house/conversation/call-panel";
import type { LiveVoice } from "@/house/conversation/live-lanes";
import { Phone } from "@/house/icons";
import { useNow } from "@/house/live/use-now";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";

const say = words.chat;

export interface AgentCallProps {
  /** The agent that answers, by its id in the API. */
  agentId: string;
  /** Its name, as people know it: "Recepción". */
  name: string;
  /** Before the call, in one line: what it can do. */
  detail?: string;
  className?: string;
}

/**
 * A call with an agent placed on a page: try it, train it, ask it by voice. One line with its button until it rings;
 * then both voices as they sound, whose turn it is and what is being said. Leaving the page ends the call. The
 * copilot's own call is not this: it lives in its panel and its pill.
 */
export function AgentCall({ agentId, ...props }: AgentCallProps) {
  return <AgentCallView call={useVoiceCall({ agentId })} {...props} />;
}

export function AgentCallView({ call, name, detail, className }: Omit<AgentCallProps, "agentId"> & { call: VoiceCallState }) {
  const now = useNow();
  const { level, mode, muted, status, turns } = call;
  const live = status === "ready";
  const voice = useMemo<LiveVoice>(() => ({
    speakers: [say.you, name],
    speaking: !live || mode === "thinking" ? undefined : mode === "speaking" ? name : muted ? undefined : say.you,
    level,
  }), [level, live, mode, muted, name]);

  if (!inCall(call) || status === "error") {
    const failure = status === "error" ? callFailure(call) : undefined;
    return (
      <section aria-label={name} className={cn("flex min-w-0 flex-wrap items-center gap-3 rounded-(--r-card) bg-card p-4 text-body text-ink shadow-(--shadow-surface)", className)}>
        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-fill text-ink-secondary"><Phone className="size-4" /></span>
        <div className="min-w-40 flex-1">
          <h2 className="text-heading font-semibold">{name}</h2>
          {failure ? <p role="alert">{[failure.line, failure.help].filter(Boolean).join(". ")}</p> : detail ? <p className="text-ink-secondary">{detail}</p> : null}
        </div>
        {failure && !failure.retry ? null : <Button size="sm" className="max-sm:h-11!" onClick={call.start}>{failure ? say.tryAgain : say.startCall}</Button>}
      </section>
    );
  }

  return (
    <CallPanel
      name={name}
      className={className}
      elapsedMs={call.startedAt === null ? 0 : now - call.startedAt}
      status={callStatusText(call, name)}
      voice={voice}
      lines={turns.map((turn) => ({ id: String(turn.id), speaker: turn.role === "user" ? say.you : name, text: turn.text }))}
      muted={muted}
      onMute={live ? call.toggleMute : undefined}
      actions={
        <>
          {call.audioBlocked ? <Button variant="secondary" size="sm" onClick={call.resumeAudio}>{say.enableAudio}</Button> : null}
          <Button variant="destructive" size="sm" onClick={call.end}>{live || status === "reconnecting" ? say.end : say.cancel}</Button>
        </>
      }
    />
  );
}
