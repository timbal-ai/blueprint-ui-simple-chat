import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";

import { GlyphButton } from "@/house/controls/glyph-button";
import { clock } from "@/house/format";
import { Download } from "@/house/icons";
import { words } from "@/house/locale";
import { StateMark } from "@/house/state/state-mark";
import { cn } from "@/lib/utils";
import { AudioPlayer, type AudioPlayerHandle } from "@/stacks/ui/audio-player";
import { Button } from "@/stacks/ui/button";
import { FindLines } from "./find-lines";
import { activeLine, recordingPath } from "./model";
import { SpokenLine } from "./spoken-line";
import { useRecording } from "./use-recording";

export interface TranscriptLine { id: string; seconds: number; speaker: string; text: string }

/** Something that happened at a point of the call: a question nobody answered, a transfer, a promise. */
export interface CallMoment {
  id: string;
  seconds: number;
  label: string;
  /** Somebody still has to act on it. */
  open?: boolean;
}

export type CallTranscriptProps = {
  label: string;
  /** In playback order, `seconds` from the start of the recording. */
  lines: readonly TranscriptLine[];
  moments?: readonly CallMoment[];
  /** Before the conversation: what the call was about, in a sentence or two. */
  summary?: ReactNode;
  /** The file's name when it is kept: "llamada-1040.mp3". Without it there is no download. */
  download?: string;
  className?: string;
} & (
  /** The product's API: `/api/calls/:id/recording` (`useRecording`). Left out, the call is only read. */
  { src?: string; player?: never } |
  { src?: never; player: (props: {ref: Ref<AudioPlayerHandle>; onTimeUpdate: (seconds:number) => void}) => ReactNode }
);

/**
 * A call, listened to and read in one place: its audio, what happened and when, and the conversation, which follows the
 * voice and takes it to any line. The conversation is there with no audio, while it is being saved or if nobody recorded it.
 */
export function CallTranscript(props: CallTranscriptProps) {
  return <Recording key={props.src} {...props} />;
}

function Recording({label,lines,moments = [],summary,download,src,player,className}: CallTranscriptProps) {
  const say = words.parts.talk.transcript;
  const ref = useRef<AudioPlayerHandle>(null);
  const box = useRef<HTMLElement>(null);
  const [seconds,setSeconds] = useState(0);
  const audio = useRecording(src);
  const heard = Boolean(player) || audio.state === "ready";
  const current = heard ? activeLine(lines,seconds) : -1;
  const at = (moment: CallMoment) => Math.max(0,activeLine(lines,moment.seconds));

  // The line being said stays in view.
  useEffect(() => {
    const line = box.current?.querySelector<HTMLElement>('[data-lines] [aria-current="true"]');
    const frame = line?.closest<HTMLElement>("[data-lines]");
    if (!line || !frame || !seconds) return;
    const [inner,outer] = [line.getBoundingClientRect(),frame.getBoundingClientRect()];
    if (inner.top < outer.top || inner.bottom > outer.bottom) frame.scrollTop += inner.top-outer.top-outer.height/3;
  },[current,seconds]);

  const jump = (to:number) => { ref.current?.seek(to); setSeconds(to); };
  // The player tells whole seconds: the one it is already in must not take the mark back to the line before.
  const follow = (to:number) => setSeconds(now => Math.floor(now) === to ? now : to);
  const note = { saving: say.saving, missing: say.missing, failed: say.unavailable, none: "", loading: "", ready: "" }[audio.state];

  return <section ref={box} aria-label={label} className={cn("min-w-0 space-y-3 rounded-(--r-card) bg-card p-4 text-body wrap-anywhere text-ink shadow-(--shadow-surface) max-sm:[&_.form-line]:min-h-11!",className)}>
    <h3 className="text-heading font-medium">{label}</h3>
    {summary ? <div className="text-sm">{summary}</div> : null}
    {player ? player({ref,onTimeUpdate:follow}) : audio.state === "ready" || audio.state === "loading" ?
      <div className="flex min-w-0 items-center gap-2">
        <AudioPlayer layout="compact" src={audio.src} peaks={audio.peaks} loading={audio.state === "loading"} duration={lines.at(-1)?.seconds} aria-label={label} ref={ref} onTimeUpdate={follow} className="max-w-none!" />
        {download && audio.src ? <GlyphButton label={say.download} variant="ghost" onClick={() => keep(audio.src!,download)}><Download aria-hidden /></GlyphButton> : null}
      </div> :
      note ? <p role="status" className="flex flex-wrap items-center gap-2 text-ink-secondary">{note}
        {audio.state === "failed" && src && recordingPath(src) && <Button variant="outline" size="xs" onClick={audio.retry}>{words.layout.retry}</Button>}
      </p> : null}
    {moments.length ? <ul aria-label={say.moments} className="flex flex-wrap gap-1.5">
      {[...moments].sort((a,b) => a.seconds-b.seconds).map(moment => {
        const face = "flex min-h-7 max-w-full min-w-0 items-center gap-2 rounded-(--control-radius) bg-fill px-2.5 py-1 text-left max-sm:min-h-11";
        const said = <><span className="text-xs text-ink-secondary tabular-nums">{clock(moment.seconds*1000)}</span><Mark moment={moment} /></>;
        return <li key={moment.id} className="min-w-0">{heard ?
          <button type="button" onClick={() => jump(moment.seconds)} className={cn(face,"outline-none hover:bg-fill-hover focus-visible:ring-1 focus-visible:ring-brand")}>{said}</button> :
          <span className={face}>{said}</span>}</li>;
      })}
    </ul> : null}
    {!lines.length ? <p className="text-ink-secondary">{say.empty}</p> :
      <FindLines label={say.find} rows={lines}>{(row,i,text) =>
        <SpokenLine key={row.id} speaker={row.speaker} first={lines[i-1]?.speaker !== row.speaker} at={clock(row.seconds*1000)} current={current === i}
          onOpen={heard ? () => jump(row.seconds) : undefined}
          after={moments.some(moment => at(moment) === i) ? moments.filter(moment => at(moment) === i).map(moment => <Mark key={moment.id} moment={moment} quiet />) : undefined}>
          {text}
        </SpokenLine>}
      </FindLines>}
  </section>;
}

function Mark({moment,quiet}: {moment: CallMoment; quiet?: boolean}) {
  if (moment.open) return <StateMark tone="warning" className={quiet ? "text-xs text-ink-secondary" : undefined}>{moment.label}</StateMark>;
  return <span className={quiet ? "text-xs text-ink-secondary" : "min-w-0 wrap-anywhere"}>{moment.label}</span>;
}

/** The audio is already in this tab: keeping it asks the server for nothing more. */
function keep(src: string, name: string) {
  const link = document.createElement("a");
  link.href = src;
  link.download = name;
  link.click();
}
