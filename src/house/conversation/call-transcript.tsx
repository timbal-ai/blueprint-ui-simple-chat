import { useRef, useState, type ReactNode, type Ref } from "react";
import { clock } from "@/house/format";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { AudioPlayer, type AudioPlayerHandle } from "@/stacks/ui/audio-player";
import { Avatar } from "@/stacks/ui/avatar";
import { FindLines } from "./find-lines";
import { activeLine, recordingPath } from "./model";

export interface TranscriptLine { id: string; seconds: number; speaker: string; text: string }
export type CallTranscriptProps = {
  label: string;
  /** In playback order. */
  lines: readonly TranscriptLine[];
  className?: string;
} & (
  { src: string; player?: never } |
  { src?: never; player: (props: {ref: Ref<AudioPlayerHandle>; onTimeUpdate: (seconds:number) => void}) => ReactNode }
);

export function CallTranscript(props: CallTranscriptProps) {
  return <Recording key={props.src} {...props} />;
}

function Recording({label,lines,src,player,className}: CallTranscriptProps) {
  const say = words.parts.talk.transcript;
  const ref = useRef<AudioPlayerHandle>(null);
  const [seconds,setSeconds] = useState(0);
  const current = activeLine(lines,seconds);
  const path = src && recordingPath(src);
  return <section aria-label={label} className={cn("min-w-0 space-y-3 rounded-(--r-card) bg-card p-4 text-body wrap-anywhere text-ink shadow-(--shadow-surface) max-sm:[&_.form-line]:min-h-11!",className)}>
    <h3 className="text-heading font-medium">{label}</h3>
    {player ? player({ref,onTimeUpdate:setSeconds}) : path ?
      <AudioPlayer layout="compact" src={path} ref={ref} onTimeUpdate={setSeconds} className="max-w-none!" /> :
      <p role="status">{say.unavailable}</p>}
    {!lines.length ? <p>{say.empty}</p> :
      <FindLines label={say.find} rows={lines}>{(row,i,text) =>
        <button key={row.id} type="button" aria-current={current === i && !!(player || path) ? "true" : undefined} disabled={!player && !path}
          onClick={() => ref.current?.seek(row.seconds)}
          className="flex min-h-11 w-full items-start gap-3 rounded-xl p-3 text-left outline-none hover:bg-fill-hover focus-visible:ring-1 focus-visible:ring-brand aria-current:bg-surface-sunken">
          <Avatar name={row.speaker} size="sm" />
          <span className="min-w-0 flex-1">
            <span className="mb-1 flex items-baseline justify-between gap-2 font-medium">
              {row.speaker}<span className={cn("text-xs tabular-nums",i === current && (player || path) ? "text-brand" : "text-ink-secondary")}>{clock(row.seconds*1000)}</span>
            </span>
            <span className="text-sm whitespace-pre-wrap">{text}</span>
          </span>
        </button>}
      </FindLines>}
  </section>;
}
