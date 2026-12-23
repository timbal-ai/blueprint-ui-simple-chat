import { useState, type ReactNode } from "react";
import { Slider } from "@/house/controls/slider";
import { toast } from "@/house/controls/toast";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { useFileAction, type FilePiece, type Write } from "./actions";
import { chapterSpans, firstSentence, overlap, parseTime, timestamp, validSpan, type Chapter, type Cue, type Span } from "./timecodes";
import { FileActions, Workspace } from "./workspace";

export type { Chapter, Cue, Span } from "./timecodes";
interface Recording extends FilePiece { duration: number }
interface Clip extends Recording {
  mode: "clip";
  lines: readonly Cue[];
  initial?: Span & { title?: string };
  /** Return the saved clip URL. */
  onSave: (clip: Span & { title: string }) => string | Promise<string>;
}
interface Captions extends Recording {
  mode: "captions";
  cues: readonly [Cue, Cue];
  onSave: Write<[Cue, Cue]>;
}
interface Chapters extends Recording {
  mode: "chapters";
  marks: readonly Chapter[];
  position: number;
  player?: ReactNode;
  onSave: Write<Chapter[]>;
}
export type RecordingEditorProps = Clip | Captions | Chapters;

const say = words.work.files.recording;
const common = words.work.files.common;

/** Key by recording. Times are milliseconds, including the controlled player position. */
export function RecordingEditor(props: RecordingEditorProps) {
  if (!Number.isSafeInteger(props.duration) || props.duration <= 0) return <Workspace {...props}>{say.invalid}</Workspace>;
  if (props.mode === "clip") return <ClipEditor {...props} />;
  if (props.mode === "captions") return <CueEditor {...props} />;
  return <ChapterEditor {...props} />;
}

function Track({ duration, spans, lanes }: { duration: number; spans: Span[]; lanes?: boolean }) {
  const conflict = lanes && spans.length === 2 && overlap(spans[0], spans[1]) > 0;
  const width = (ms: number) => `${100 * ms / duration}%`;
  return (
    <div aria-hidden className="space-y-1">
      {(lanes ? spans.map(span => [span]) : [spans]).map((row, lane) => (
        <div key={lane} className="relative h-7 overflow-hidden rounded-md bg-surface-sunken">
          {row.map((span, i) => validSpan(span, duration) && (
            <div key={i} className={cn("absolute inset-y-0 flex items-center justify-center border-r border-card text-xs tabular-nums", (i + lane) % 2 ? "bg-ink/15" : "bg-brand/20")}
              style={{ left: width(span.start), width: width(span.end - span.start) }}>
              {!lanes && (span.end - span.start) / duration > .32 && timestamp(span.end - span.start)}
            </div>
          ))}
          {conflict && <div className="absolute inset-y-0 bg-destructive/50" style={{ left: width(Math.max(spans[0].start, spans[1].start)), width: width(overlap(spans[0], spans[1])) }} />}
        </div>
      ))}
      <div className="flex justify-between text-xs text-ink-secondary tabular-nums"><span>{timestamp(0)}</span>{timestamp(duration)}</div>
    </div>
  );
}

function Endpoints({ values, change }: { values: string[]; change: (next: string[]) => void }) {
  return <div className="grid grid-cols-2 gap-3">{values.map((time, i) => (
    <Input key={i} label={i ? say.end : say.start} value={time} onValueChange={value => change(values.map((v, j) => j === i ? value : v))} />
  ))}</div>;
}

function ClipEditor(props: Clip) {
  const { lines, duration, onSave } = props;
  const initial = props.initial && validSpan(props.initial, duration) ? props.initial : undefined;
  const [times, setTimes] = useState([timestamp(initial?.start ?? lines[0]?.start ?? 0), timestamp(initial?.end ?? lines[0]?.end ?? duration)]);
  const [anchor, setAnchor] = useState<Cue>();
  const [custom, setCustom] = useState(initial?.title);
  const [link, setLink] = useState("");
  const { busy, run, copy } = useFileAction();
  const [start, end] = times.map(parseTime);
  const range = { start, end };
  const valid = validSpan(range, duration);
  const title = custom ?? firstSentence(lines, range);
  function change(next: string[]) {
    setTimes(next);
    setAnchor(undefined);
    setLink("");
  }
  return (
    <Workspace {...props} busy={busy} meta={valid ? timestamp(end - start) : say.invalid}>
      <Slider aria-label={say.range} value={valid ? [start, end] : [0, duration]} max={duration} step={1} disabled={busy}
        formatValue={timestamp} onValueChange={values => change(values.map(timestamp))} />
      <Endpoints values={times} change={change} />
      {!!lines.length && <div>
        <p className="mb-1 text-xs text-ink-secondary">{say.select}</p>
        {lines.map((line, i) => (
          <button key={i} type="button" disabled={!validSpan(line, duration)} aria-pressed={overlap(line, range) > 0}
            className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 py-2 text-left outline-none hover:bg-fill-hover focus-visible:ring-1 focus-visible:ring-brand aria-pressed:bg-brand/10"
            onClick={() => {
              change([timestamp(Math.min(anchor?.start ?? line.start, line.start)), timestamp(Math.max(anchor?.end ?? line.end, line.end))]);
              if (!anchor) setAnchor(line);
            }}>
            <span className="w-16 shrink-0 text-xs whitespace-nowrap text-ink-secondary tabular-nums">{timestamp(line.start)}</span>
            <span>{line.text}</span>
          </button>
        ))}
      </div>}
      <Input label={say.title} value={title} onValueChange={value => { setCustom(value); setLink(""); }} />
      <FileActions>
        {link ? <Button variant="outline" onClick={() => copy(link)}>{say.copy}</Button> :
          <Button disabled={!valid || !title.trim()} onClick={() => run(async () => {
            const url = safeHref(await onSave({ start, end, title: title.trim() }));
            if (!url) throw new Error();
            setLink(new URL(url, location.href).href);
            toast.success(common.saved);
          })}>{say.clip}</Button>}
      </FileActions>
    </Workspace>
  );
}

function CueEditor(props: Captions) {
  const { duration, cues, onSave } = props;
  const [times, setTimes] = useState(cues.map(cue => [timestamp(cue.start), timestamp(cue.end)]));
  const { busy, run } = useFileAction();
  const [done, setDone] = useState(false);
  function cue(i: number) {
    return { text: cues[i].text, start: parseTime(times[i][0]), end: parseTime(times[i][1]) };
  }
  const a = cue(0), b = cue(1);
  const valid = validSpan(a, duration) && validSpan(b, duration) && a.start < b.start;
  const clash = valid && overlap(a, b) > 0;
  function change(i: number, next: string[]) {
    setTimes(times.map((row, j) => i === j ? next : row));
    setDone(false);
  }
  return (
    <Workspace {...props} busy={busy} meta={timestamp(duration)}>
      <Track duration={duration} spans={[a, b]} lanes />
      {times.map((row, i) => (
        <fieldset key={i} className="min-w-0">
          <legend className="mb-2">{num(i + 1)} · {cues[i].text}</legend>
          <Endpoints values={row} change={next => change(i, next)} />
        </fieldset>
      ))}
      <FileActions>
        <span role="status" className="mr-auto text-destructive">{!valid ? say.invalid : clash ? `${say.overlap} · ${timestamp(overlap(a,b))}` : null}</span>
        {clash && <Button variant="outline" onClick={() => change(0, [times[0][0], timestamp(b.start)])}>{say.trim}</Button>}
        <Button disabled={!valid || clash || done} onClick={() => run(async () => { await onSave([a,b]); setDone(true); })}>{done ? common.saved : common.save}</Button>
      </FileActions>
    </Workspace>
  );
}

function ChapterEditor(props: Chapters) {
  const { duration, position, player, onSave } = props;
  const [marks, setMarks] = useState(props.marks);
  const [time, setTime] = useState(timestamp(position));
  const [title, setTitle] = useState("");
  const [done, setDone] = useState(false);
  const { busy, run } = useFileAction();
  const spans = chapterSpans(marks, duration);
  const start = parseTime(time);
  const issue = !(start >= 0 && start < duration) ? say.invalid : marks.some(mark => mark.start === start) ? say.clash : "";
  const valid = spans.every(span => validSpan(span, duration) && span.title.trim());
  return (
    <Workspace {...props} busy={busy} meta={timestamp(duration)}>
      {player}
      <Track duration={duration} spans={spans} />
      <ol aria-live="polite" className="divide-y divide-hairline">
        {spans.map((mark, i) => (
          <li key={i} className="flex flex-wrap items-center gap-2 py-1">
            <span className="text-xs text-ink-secondary tabular-nums">{timestamp(mark.start)}</span>
            <span className="min-w-16 flex-1">{mark.title}</span>
            <span className="text-xs tabular-nums"><span className="sr-only">{say.length} </span>{timestamp(mark.end - mark.start)}</span>
            <Button size="sm" variant="ghost" aria-label={`${common.remove} ${mark.title}`} onClick={() => {
              setMarks(spans.filter(item => item !== mark)); setDone(false);
            }}>{common.remove}</Button>
          </li>
        ))}
      </ol>
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
        <Input label={say.start} value={time} onValueChange={setTime} error={time ? issue || undefined : undefined} />
        <Input label={say.chapter} value={title} onValueChange={setTitle} />
      </div>
      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="ghost" onClick={() => setTime(timestamp(position))}>{say.here} · {timestamp(position)}</Button>
        <Button variant="outline" disabled={!!issue || !title.trim()} onClick={() => {
          setMarks([...marks, { title: title.trim(), start }]); setTime(""); setTitle(""); setDone(false);
        }}>{say.add}</Button>
      </div>
      <FileActions>
        {!valid && <span role="alert" className="mr-auto text-destructive">{say.invalid}</span>}
        <Button disabled={!valid || !spans.length || done || !!title.trim() || (!!time && !!issue)} onClick={() => run(async () => {
          await onSave(spans.map(({ start, title }) => ({ start, title }))); setDone(true);
        })}>{done ? common.saved : common.save}</Button>
      </FileActions>
    </Workspace>
  );
}
