import { useCallback, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type Ref } from "react";

import { GlyphButton } from "@/house/controls/glyph-button";
import { clock } from "@/house/format";
import { Download, Pause, Play } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { activeLine } from "./model";
import type { Said } from "./talk-lanes";
import { TalkTrack } from "./talk-track";

/** Something that happened at a point of the call: a question nobody answered, a transfer, a promise. */
export interface CallMoment {
  id: string;
  seconds: number;
  label: string;
  /** Somebody still has to act on it. */
  open?: boolean;
}

export interface CallPlayerHandle {
  /** Takes the voice to that second and, stopped or not, leaves it as it was. */
  seek: (seconds: number) => void;
  play: () => void;
  pause: () => void;
}

export interface CallPlayerProps {
  /** Read aloud as the name of the recording. */
  label: string;
  /** An address the browser plays by itself: the one `useRecording` gives. */
  src?: string;
  /** The recording is on its way: its lanes are drawn already, from what was said. */
  loading?: boolean;
  peaks?: readonly number[];
  /** What was said and by whom: a lane each. With none it is one voice, a voicemail. */
  lines?: readonly Said[];
  moments?: readonly CallMoment[];
  /** The file's name when it is kept. Without it there is no download. */
  download?: string;
  onTimeUpdate?: (seconds: number) => void;
  ref?: Ref<CallPlayerHandle>;
  className?: string;
}

const SPEEDS = [1, 1.25, 1.5, 2];
const BACK = 10;
const KEYS: Record<string, number> = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -30, PageUp: 30 };
const NO_LINES: readonly Said[] = [];
/** A line sought by its own second has begun, whatever the audio rounds it to. */
const lineAt = (lines: readonly Said[], at: number) => lines[activeLine(lines, at + 0.05)];

/**
 * A call's recording with each voice on its own lane. Point at any part and it says who spoke there and what they said;
 * press and it plays from there. Its head and its clock move outside React, so a long conversation beside it stays still.
 */
export function CallPlayer({ label, src, loading = false, peaks, lines = NO_LINES, moments = [], download, onTimeUpdate, ref, className }: CallPlayerProps) {
  const say = words.parts.talk.player;
  const audio = useRef<HTMLAudioElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const [length, setLength] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [unreadable, setUnreadable] = useState<string>();
  const [speed, setSpeed] = useState(1);
  const [speaking, setSpeaking] = useState<string>();
  const [cursor, setCursor] = useState<number | null>(null);
  const last = lines.at(-1);
  const end = length || (last ? last.seconds + 4 : 1);
  const broken = Boolean(src) && unreadable === src;
  const ready = Boolean(src) && !loading && !broken;

  const draw = useCallback((at: number) => {
    track.current?.style.setProperty("--at", String(Math.min(1, at / end)));
    if (time.current) time.current.textContent = clock(at * 1000);
    slider.current?.setAttribute("aria-valuenow", String(Math.floor(at)));
    slider.current?.setAttribute("aria-valuetext", [clock(at * 1000), lineAt(lines, at)?.speaker].filter(Boolean).join(", "));
  }, [end, lines]);

  const tell = useCallback((at: number) => {
    draw(at);
    setSpeaking(lineAt(lines, at)?.speaker);
    onTimeUpdate?.(at);
  }, [draw, lines, onTimeUpdate]);

  const seek = useCallback((to: number) => {
    if (!audio.current || !ready) return;
    const at = Math.max(0, Math.min(to, end));
    audio.current.currentTime = at;
    tell(at);
  }, [end, ready, tell]);

  const play = useCallback(() => void audio.current?.play().catch(() => setPlaying(false)), []);
  const pause = useCallback(() => audio.current?.pause(), []);
  useImperativeHandle(ref, () => ({ seek, play, pause }), [seek, play, pause]);

  // The audio tells its time four times a second: between two of them the head follows the clock of the screen.
  useEffect(() => {
    draw(audio.current?.currentTime ?? 0);
    if (!playing) return;
    let frame = requestAnimationFrame(function follow() {
      draw(audio.current?.currentTime ?? 0);
      frame = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, draw]);

  const point = (event: PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)) * end;
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const now = audio.current?.currentTime ?? 0;
    const to = event.key === "Home" ? 0 : event.key === "End" ? end : event.key in KEYS ? now + KEYS[event.key] : undefined;
    if (to !== undefined) seek(to);
    else if (event.key === " " || event.key === "Enter") (playing ? pause : play)();
    else return;
    event.preventDefault();
  };
  const faster = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    if (audio.current) audio.current.playbackRate = next;
    setSpeed(next);
  };

  const read = cursor === null ? undefined : lineAt(lines, cursor);
  const near = cursor === null ? undefined : moments.find((moment) => Math.abs(moment.seconds - cursor) < end / 60);

  return (
    <div role="group" aria-label={label} aria-busy={loading || undefined} data-slot="call-player" className={cn("min-w-0 space-y-3", className)}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onLoadedMetadata={({ currentTarget: own }) => {
          if (Number.isFinite(own.duration)) setLength(own.duration);
          own.playbackRate = speed;
        }}
        onDurationChange={({ currentTarget: own }) => Number.isFinite(own.duration) && setLength(own.duration)}
        onTimeUpdate={({ currentTarget: own }) => tell(own.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setUnreadable(src)}
      />
      <TalkTrack ref={track} lines={lines} end={end} peaks={peaks} speaking={speaking} marks={moments} className="pt-1">
        <span aria-hidden className="talk-head" />
        {cursor === null ? null : (
          <div aria-hidden className="contents" style={{ "--x": cursor / end } as CSSProperties}>
            <span className="talk-cursor" />
            <span className="talk-tip">
              <span className="block tabular-nums">{[clock(cursor * 1000), read?.speaker].filter(Boolean).join(" · ")}</span>
              {near ? <span className="block font-medium">{near.label}</span> : null}
              {read ? <span className="line-clamp-2">{read.text}</span> : null}
            </span>
          </div>
        )}
        <div
          ref={slider}
          role="slider"
          tabIndex={ready ? 0 : -1}
          aria-label={say.position}
          aria-disabled={!ready || undefined}
          aria-valuemin={0}
          aria-valuemax={Math.floor(end)}
          aria-valuenow={0}
          className="talk-reader"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            seek(point(event));
          }}
          onPointerMove={(event) => {
            const at = point(event);
            setCursor(at);
            if (event.currentTarget.hasPointerCapture(event.pointerId)) seek(at);
          }}
          onPointerLeave={() => setCursor(null)}
          onPointerUp={(event) => event.pointerType !== "mouse" && setCursor(null)}
          onPointerCancel={() => setCursor(null)}
          onKeyDown={onKeyDown}
        />
      </TalkTrack>
      <div className="flex items-center gap-1">
        <GlyphButton label={playing ? say.pause : say.play} variant="solid" size="lg" disabled={!ready} onClick={playing ? pause : play}>
          {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        </GlyphButton>
        {broken ? <p role="status" className="mr-auto pl-2 text-body text-ink-secondary">{words.parts.talk.transcript.unavailable}</p> :
          <p className="mr-auto pl-2 text-body text-ink-secondary tabular-nums"><span ref={time} className="text-ink">{clock(0)}</span> / {clock(end * 1000)}</p>}
        <Button variant="ghost" size="sm" disabled={!ready} aria-label={say.back(BACK)} onClick={() => seek((audio.current?.currentTime ?? 0) - BACK)}>−{BACK} s</Button>
        <Button variant="ghost" size="sm" disabled={!ready} aria-label={say.speed(speed)} onClick={faster}>{speed}×</Button>
        {download && src ? <GlyphButton label={words.parts.talk.transcript.download} variant="ghost" onClick={() => keep(src, download)}><Download aria-hidden /></GlyphButton> : null}
      </div>
    </div>
  );
}

/** The audio is already in this tab: keeping it asks the server for nothing more. */
function keep(src: string, name: string) {
  const link = document.createElement("a");
  link.href = src;
  link.download = name;
  link.click();
}
