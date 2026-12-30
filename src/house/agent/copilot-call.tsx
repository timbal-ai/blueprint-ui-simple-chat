import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { callFailure, callStatusText, useElapsed } from "@/chat/voice/call-status";
import type { VoiceCallState } from "@/chat/voice/use-voice-call";
import { useVoiceLevel } from "@/chat/voice/use-voice-level";
import { VoiceLevel } from "@/chat/voice/voice-level";
import { HangUp, Mic, MicOff, PanelRight, ProgressNone, X } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { Tooltip } from "@/stacks/ui/tooltip";

const say = words.chat;
/** The line that opens the panel: the capsule's height, its corner and its focus ring. */
const LINE = "-ml-3.5 flex h-(--copilot-pill-h) min-w-0 flex-1 items-center gap-2.5 rounded-l-3xl pl-3.5 text-left text-(length:--copilot-pill-text) text-ink outline-none focus-visible:shadow-(--shadow-focus)";
const CONTROLS = "mr-2 ml-1.5 flex shrink-0 items-center gap-1";

/** The voice around the capsule: a halo that swells with whoever is speaking, and rests under reduced motion. */
function Halo({ call, active }: { call: VoiceCallState; active: boolean }) {
  const halo = useRef<HTMLSpanElement>(null);
  const draw = useCallback((value: number) => halo.current?.style.setProperty("--voice", value.toFixed(3)), []);
  useVoiceLevel(call.level, active, draw);
  return <span ref={halo} aria-hidden data-slot="copilot-call-halo" data-active={active ? "" : undefined} />;
}

/** The words as they are said, on one line that keeps its end in view: the start gives way under a fade. */
function LiveLine({ text }: { text: string }) {
  const line = useRef<HTMLSpanElement>(null);
  const [over, setOver] = useState(false);
  useLayoutEffect(() => {
    const box = line.current;
    if (box) setOver((box.firstElementChild as HTMLElement).offsetWidth > box.clientWidth + 1);
  }, [text]);
  return (
    <span ref={line} data-slot="copilot-call-said" data-over={over ? "" : undefined} className="flex justify-end overflow-hidden text-xs text-ink-tertiary">
      <span className="min-w-full shrink-0 whitespace-pre">{text}</span>
    </span>
  );
}

export interface PillCallProps {
  call: VoiceCallState;
  /** The copilot's name (`config.copilot.name`). */
  name: string;
  /** The pill is in sight: hidden under the open panel, nothing in it moves. */
  shown?: boolean;
  onOpen: () => void;
}

/**
 * The pill while a voice call goes on behind the closed panel: the voice's
 * level, what is happening with the last words said under it, the time on the
 * call, and mute, the panel and hang up at the right. The whole line opens the
 * panel on the conversation. It says the same as the panel's card
 * (`VoiceBar`), from the same call, so a microphone is never open out of
 * sight. Where a list's pager leaves no room (a phone), it keeps the level,
 * mute and hang up. A call that failed says why, with a retry when one helps.
 */
export function PillCall({ call, name, shown = true, onOpen }: PillCallProps) {
  const elapsed = useElapsed(call.startedAt);
  const open = words.agent.openLabel(name);

  if (call.status === "error") {
    const { line, retry } = callFailure(call);
    return (
      <>
        <button type="button" data-slot="copilot-call" data-state="error" aria-label={`${line}. ${open}`} onClick={onOpen} className={LINE}>
          <ProgressNone aria-hidden data-tone="danger" className="size-4 shrink-0 text-tone-fg" />
          <span data-slot="copilot-call-words" className="line-clamp-2 min-w-0 flex-1 text-pretty">
            {line}
          </span>
        </button>
        <span className={CONTROLS}>
          {retry ? (
            <span data-slot="copilot-call-more" className="flex">
              <Button variant="secondary" size="sm" onClick={call.start}>
                {say.tryAgain}
              </Button>
            </span>
          ) : null}
          <Tooltip content={say.dismiss} placement="top">
            <IconButton variant="ghost" size="sm" aria-label={say.dismiss} onClick={call.dismissError}>
              <X />
            </IconButton>
          </Tooltip>
        </span>
      </>
    );
  }

  const live = call.status === "ready";
  // Muted, the agent can still be heard, and seen to speak.
  const heard = live && shown && (!call.muted || call.mode === "speaking");
  const text = callStatusText(call, name);
  const said = call.turns.at(-1)?.text;
  const end = live || call.status === "reconnecting" ? say.end : say.cancel;
  return (
    <>
      <Halo call={call} active={heard} />
      <button type="button" data-slot="copilot-call" data-state={call.status} aria-label={`${text}. ${open}`} onClick={onOpen} className={LINE}>
        <VoiceLevel level={call.level} active={heard} />
        <span data-slot="copilot-call-words" className="flex min-w-0 flex-1 flex-col">
          <span key={text} data-slot="text-swap" className="truncate font-medium">
            {text}
          </span>
          {said ? <LiveLine text={said} /> : null}
        </span>
      </button>
      {/* Blocked audio needs its button and its words more than the time. */}
      {elapsed && !call.audioBlocked ? (
        <span role="timer" data-slot="copilot-call-time" aria-label={say.callTime(elapsed)} className="ml-2.5 shrink-0 text-xs text-ink-tertiary tabular-nums">
          {elapsed}
        </span>
      ) : null}
      <span className={CONTROLS}>
        {call.audioBlocked ? (
          <span data-slot="copilot-call-more" className="flex">
            <Button variant="secondary" size="sm" onClick={call.resumeAudio}>
              {say.enableAudio}
            </Button>
          </span>
        ) : live ? (
          <Tooltip content={call.muted ? say.unmute : say.mute} placement="top">
            <IconButton variant={call.muted ? "soft" : "ghost"} size="sm" aria-label={say.muteMic} aria-pressed={call.muted} onClick={call.toggleMute}>
              {call.muted ? <MicOff /> : <Mic />}
            </IconButton>
          </Tooltip>
        ) : null}
        <span data-slot="copilot-call-panel">
          <Tooltip content={open} shortcut={["⌘", "J"]} placement="top">
            <IconButton variant="ghost" size="sm" aria-label={open} onClick={onOpen}>
              <PanelRight />
            </IconButton>
          </Tooltip>
        </span>
        <Tooltip content={end} placement="top">
          <Button variant="destructive" size="sm" className="ml-0.5 w-8 px-0!" aria-label={end} leadingIcon={<HangUp />} onClick={call.end} />
        </Tooltip>
      </span>
    </>
  );
}

/** The call on the rail's copilot row, while the panel is closed: the voice's level and the time, in the room the key hint has. */
export function RailCall({ call, name }: { call: VoiceCallState; name: string }) {
  const elapsed = useElapsed(call.startedAt);
  return (
    <span data-slot="copilot-rail-call" className="mr-1 inline-flex shrink-0 items-center gap-1.5 font-normal text-rail-caption tabular-nums">
      <VoiceLevel level={call.level} active={call.status === "ready" && (!call.muted || call.mode === "speaking")} className="text-current" />
      <span className="sr-only">{say.callWith(name)}</span>
      {elapsed ? <span aria-hidden>{elapsed}</span> : null}
    </span>
  );
}
