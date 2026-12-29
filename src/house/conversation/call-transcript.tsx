import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { clock } from "@/house/format";
import { words } from "@/house/locale";
import { StateMark } from "@/house/state/state-mark";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { CallPlayer, type CallMoment, type CallPlayerHandle } from "./call-player";
import { FindLines } from "./find-lines";
import { activeLine, recordingPath } from "./model";
import { SpokenLine } from "./spoken-line";
import { useRecording } from "./use-recording";

export interface TranscriptLine { id: string; seconds: number; speaker: string; text: string }

export type { CallMoment };

export interface CallTranscriptProps {
  label: string;
  /** In playback order, `seconds` from the start of the recording. */
  lines: readonly TranscriptLine[];
  moments?: readonly CallMoment[];
  /** Before the conversation: what the call was about, in a sentence or two. */
  summary?: ReactNode;
  /** The file's name when it is kept: "llamada-1040.mp3". Without it there is no download. */
  download?: string;
  /** The product's API: `/api/calls/:id/recording` (`useRecording`). Left out, the call is only read. */
  src?: string;
  className?: string;
}

/**
 * A call, listened to and read in one place: its audio, what happened and when, and the conversation, which follows the
 * voice and takes it to any line. The conversation is there with no audio, while it is being saved or if nobody recorded it.
 */
export function CallTranscript(props: CallTranscriptProps) {
  return <Recording key={props.src} {...props} />;
}

function Recording({label,lines,moments = [],summary,download,src,className}: CallTranscriptProps) {
  const say = words.parts.talk.transcript;
  const ref = useRef<CallPlayerHandle>(null);
  const box = useRef<HTMLElement>(null);
  const [playing,setPlaying] = useState(-1);
  const audio = useRecording(src);
  const heard = audio.state === "ready";
  const current = heard ? playing : -1;
  const at = (moment: CallMoment) => Math.max(0,activeLine(lines,moment.seconds));

  // The line being said stays in view.
  useEffect(() => {
    const line = box.current?.querySelector<HTMLElement>('[data-lines] [aria-current="true"]');
    const frame = line?.closest<HTMLElement>("[data-lines]");
    if (!line || !frame) return;
    const [inner,outer] = [line.getBoundingClientRect(),frame.getBoundingClientRect()];
    if (inner.top < outer.top || inner.bottom > outer.bottom) frame.scrollTop += inner.top-outer.top-outer.height/3;
  },[current]);

  const jump = (to:number) => ref.current?.seek(to);
  // Four times a second, but the page is drawn again only when somebody starts another line.
  const follow = useCallback((to:number) => setPlaying(activeLine(lines,to+0.05)),[lines]);
  const note = { saving: say.saving, missing: say.missing, failed: say.unavailable, none: "", loading: "", ready: "" }[audio.state];

  return <section ref={box} aria-label={label} className={cn("min-w-0 space-y-3 rounded-(--r-card) bg-card p-4 text-body wrap-anywhere text-ink shadow-(--shadow-surface) max-sm:[&_.form-line]:min-h-11!",className)}>
    <h3 className="text-heading font-medium">{label}</h3>
    {summary ? <div className="text-sm">{summary}</div> : null}
    {audio.state === "ready" || audio.state === "loading" ?
      <CallPlayer ref={ref} label={label} src={audio.src} loading={audio.state === "loading"} peaks={audio.peaks} lines={lines} moments={moments} download={download} onTimeUpdate={follow} className="py-1" /> :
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
