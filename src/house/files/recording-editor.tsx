import { GlyphButton } from "@/house/controls/glyph-button";
import { useState, type ReactNode } from "react";
import { Slider } from "@/house/controls/slider";
import { toast } from "@/house/controls/toast";
import { UndoArrow, Copy, AudioLines, ListChecks, Mic, X } from "@/house/icons";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { useFileAction, type FilePiece, type Write } from "./actions";
import {
  chapterSpans,
  firstSentence,
  overlap,
  parseTime,
  timestamp,
  validSpan,
  type Chapter,
  type Cue,
  type Span,
} from "./timecodes";
import { FileActions, Workspace } from "./workspace";

export type { Chapter, Cue, Span } from "./timecodes";
interface Recording extends FilePiece {
  duration: number;
}
interface Clip extends Recording {
  mode: "clip";
  lines: readonly Cue[];
  peaks?: readonly number[];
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
  suggestedTitle?: string;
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

export function CaptionTimingRepair(props: Omit<Captions, "mode">) {
  return <RecordingEditor {...props} mode="captions" />;
}

export function RecordingChapterMarks(props: Omit<Chapters, "mode">) {
  return <RecordingEditor {...props} mode="chapters" />;
}

function Scale({ duration, start = 0 }: { duration: number; start?: number }) {
  return (
    <div aria-hidden className="flex justify-between gap-1 text-xs text-ink-secondary tabular-nums">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={i % 2 ? "hidden @md:block" : undefined}>
          {timestamp(start + Math.floor((duration * i) / 4000) * 1000)}
        </span>
      ))}
    </div>
  );
}

function Endpoints({ values, change, original }: { original?: Span; values: string[]; change: (next: string[]) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {values.map((time, i) => (
        <Input
          key={i}
          hint={
            original && timestamp(i ? original.end : original.start) !== time
              ? `${say.was} ${timestamp(i ? original.end : original.start)}`
              : undefined
          }
          label={i ? say.end : say.start}
          value={time}
          onValueChange={(value) => change(values.map((v, j) => (j === i ? value : v)))}
        />
      ))}
    </div>
  );
}

function ClipEditor(props: Clip) {
  const { lines, duration, onSave } = props;
  const initial = props.initial && validSpan(props.initial, duration) ? props.initial : undefined;
  const [times, setTimes] = useState([
    timestamp(initial?.start ?? lines[0]?.start ?? 0),
    timestamp(initial?.end ?? lines[0]?.end ?? duration),
  ]);
  const [anchor, setAnchor] = useState<Span | undefined>(initial);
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
  const peaks = props.peaks ?? [];
  return (
    <Workspace {...props} icon={<Mic />} busy={busy} meta={valid ? `${say.length} · ${timestamp(end - start)}` : say.invalid}>
      <div className="space-y-3 rounded-2xl bg-surface-sunken p-4">
        <div className="file-wave relative">
          <div className="pointer-events-none absolute inset-y-0 inset-x-2.5 flex items-center gap-px" aria-hidden>
            {peaks.map((height, i) => {
              const t = ((i + 0.5) * duration) / peaks.length;
              return (
                <span
                  key={i}
                  className={cn("flex-1 rounded-full", valid && t >= start && t < end ? "bg-ink" : "bg-ink/20")}
                  style={{ height: `${Math.min(1, Math.max(0.05, height)) * 100}%` }}
                />
              );
            })}
          </div>
          <Slider
            aria-label={say.range}
            value={valid ? [start, end] : [0, duration]}
            max={duration}
            step={1}
            disabled={busy}
            formatValue={timestamp}
            onValueChange={(values) => change(values.map(timestamp))}
          />
        </div>
        <Scale duration={duration} />
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-64 max-w-full">
            <Endpoints values={times} change={change} />
          </div>
          <span>
            {say.length} · {valid ? timestamp(end - start) : say.invalid}
          </span>
        </div>
      </div>
      {!!lines.length && (
        <div>
          <p className="mb-2 flex flex-wrap justify-between gap-2 text-heading font-medium">
            {say.transcript}
            <span className="text-xs font-normal text-ink-secondary">{anchor ? say.extend : say.select}</span>
          </p>
          {lines.map((line, i) => (
            <button
              key={i}
              type="button"
              disabled={!validSpan(line, duration)}
              aria-pressed={overlap(line, range) > 0}
              className="flex min-h-11 w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-2 py-2 text-left outline-none hover:bg-fill-hover focus-visible:ring-1 focus-visible:ring-brand aria-pressed:bg-brand/10"
              onClick={() => {
                change([
                  timestamp(Math.min(anchor?.start ?? line.start, line.start)),
                  timestamp(Math.max(anchor?.end ?? line.end, line.end)),
                ]);
                if (!anchor) setAnchor(line);
              }}
            >
              <span className="w-16 shrink-0 text-xs whitespace-nowrap text-ink-secondary tabular-nums">
                {timestamp(line.start)}
              </span>
              {line.speaker && <span className="w-28 text-xs text-ink-secondary">{line.speaker}</span>}
              <span className="w-full text-sm font-medium text-ink @md:flex-1">{line.text}</span>
            </button>
          ))}
        </div>
      )}
      <FileActions>
        <div className="mr-auto min-w-48 flex-1">
          <Input
            label={custom === undefined ? `${say.title} · ${say.generated}` : say.title}
            value={title}
            onValueChange={(value) => {
              setCustom(value);
              setLink("");
            }}
          />
        </div>
        {link ? (
          <GlyphButton label={say.copy} variant="outline" onClick={() => copy(link)}>
            <Copy />
          </GlyphButton>
        ) : (
          <Button
            disabled={!valid || !title.trim()}
            onClick={() =>
              run(async () => {
                const url = safeHref(await onSave({ start, end, title: title.trim() }));
                if (!url) throw new Error();
                setLink(new URL(url, location.href).href);
                toast.success(common.saved);
              })
            }
          >
            {say.clip}
          </Button>
        )}
      </FileActions>
    </Workspace>
  );
}

function CueEditor(props: Captions) {
  const { duration, cues, onSave } = props;
  const [times, setTimes] = useState(cues.map((cue) => [timestamp(cue.start), timestamp(cue.end)]));
  const { busy, run } = useFileAction();
  const [done, setDone] = useState(false);
  function cue(i: number) {
    return { ...cues[i], start: parseTime(times[i][0]), end: parseTime(times[i][1]) };
  }
  const a = cue(0),
    b = cue(1);
  const valid = validSpan(a, duration) && validSpan(b, duration) && a.start < b.start;
  const clash = valid && overlap(a, b) > 0;
  function change(i: number, next: string[]) {
    setTimes(times.map((row, j) => (i === j ? next : row)));
    setDone(false);
  }
  return (
    <Workspace
      {...props}
      attention={clash || !valid}
      icon={<AudioLines />}
      busy={busy}
      meta={!valid ? say.invalid : clash ? `${say.overlap} · ${timestamp(overlap(a, b))}` : say.clear}
    >
      <div className="space-y-3 rounded-2xl bg-surface-sunken p-4">
        <p className="flex justify-between text-heading font-medium">
          {say.timeline}
          <span className="text-xs text-ink-secondary">
            {timestamp(0)} – {timestamp(duration)}
          </span>
        </p>
        <div className="relative h-28">
          {Array.from({ length: 13 }, (_, i) => (
            <span key={i} className="absolute inset-y-0 w-px bg-hairline" style={{ left: `${(100 * i) / 12}%` }} />
          ))}
          {[a, b].map(
            (span, i) =>
              validSpan(span, duration) && (
                <div
                  key={i}
                  className={cn(
                    "absolute flex h-13 flex-col justify-center overflow-hidden rounded-xl border border-hairline bg-card px-2 text-xs whitespace-nowrap",
                    i ? "bottom-0" : "top-0",
                  )}
                  style={{ left: `${(100 * span.start) / duration}%`, width: `${(100 * (span.end - span.start)) / duration}%` }}
                >
                  {say.cue} {num(span.number ?? i + 1)}
                  <span className="hidden text-ink-secondary tabular-nums @lg:block">
                    {timestamp(span.start)} – {timestamp(span.end)}
                  </span>
                </div>
              ),
          )}
          {clash && (
            <span
              aria-hidden
              className="file-overlap absolute inset-y-0 rounded-md border border-ink"
              style={{ left: `${(100 * b.start) / duration}%`, width: `${(100 * overlap(a, b)) / duration}%` }}
            />
          )}
        </div>
        <div className="hidden justify-between text-xs text-ink-secondary tabular-nums @3xl:flex">
          {Array.from({ length: 13 }, (_, i) => (
            <span key={i}>{timestamp(Math.round((duration * i) / 12))}</span>
          ))}
        </div>
        <div className="@3xl:hidden">
          <Scale duration={duration} />
        </div>
        <div
          role="status"
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 rounded-xl p-4",
            clash ? "bg-warning-soft text-warning-text" : "bg-card",
          )}
        >
          <span>
            {!valid
              ? say.invalid
              : clash
                ? `${say.overlap} · ${timestamp(b.start)} – ${timestamp(Math.min(a.end, b.end))}`
                : `${say.clear} · ${timestamp(a.end)} → ${timestamp(b.start)}`}
          </span>
          {clash && (
            <Button variant="outline" onClick={() => change(0, [times[0][0], timestamp(b.start)])}>
              {say.trim}
            </Button>
          )}
        </div>
      </div>
      <div className="divide-y divide-hairline">
        {times.map((row, i) => (
          <div key={i} className="flex flex-wrap items-start gap-3 py-4">
            <p className="min-w-48 flex-1 text-sm font-medium text-ink">
              <span className="mb-1 block text-xs text-ink-secondary">
                {say.cue} {num(cues[i].number ?? i + 1)}
              </span>
              {cues[i].text}
            </p>
            <div className="w-60 max-w-full">
              <Endpoints values={row} original={cues[i]} change={(next) => change(i, next)} />
            </div>
            <p className="text-xs text-ink-secondary">
              {say.length}
              <span className="mt-2 block text-body text-ink">
                {valid ? timestamp((i ? b : a).end - (i ? b : a).start) : "—"}
              </span>
            </p>
          </div>
        ))}
      </div>
      <FileActions>
        <span className="mr-auto text-xs text-ink-secondary">
          {!valid ? say.invalid : clash ? say.overlap : times.map((pair) => pair.join("–")).join(" · ")}
        </span>
        <Button
          variant="ghost"
          onClick={() => {
            setTimes(cues.map((cue) => [timestamp(cue.start), timestamp(cue.end)]));
            setDone(false);
          }}
        >
          {say.reset}
        </Button>
        <Button
          disabled={!valid || clash || done}
          onClick={() =>
            run(async () => {
              await onSave([a, b]);
              setDone(true);
            })
          }
        >
          {done ? common.saved : say.save}
        </Button>
      </FileActions>
    </Workspace>
  );
}

function ChapterEditor(props: Chapters) {
  const { duration, position, player, onSave } = props;
  const [marks, setMarks] = useState(props.marks);
  const [history, setHistory] = useState<readonly (readonly Chapter[])[]>([]);
  function change(next: readonly Chapter[]) {
    setHistory([...history, marks]);
    setMarks(next);
    setDone(false);
  }
  const [time, setTime] = useState(timestamp(position));
  const [title, setTitle] = useState(props.suggestedTitle ?? "");
  const [done, setDone] = useState(false);
  const { busy, run } = useFileAction();
  const spans = chapterSpans(marks, duration);
  const start = parseTime(time);
  const issue = !(start >= 0 && start < duration) ? say.invalid : marks.some((mark) => mark.start === start) ? say.clash : "";
  const valid = spans.every((span) => validSpan(span, duration) && span.title.trim());
  return (
    <Workspace {...props} busy={busy} icon={<ListChecks />} meta={`${say.marks} · ${num(spans.length)}`}>
      <div className="space-y-2 rounded-2xl bg-surface-sunken p-4">
        <div className="relative h-14">
          {spans.map(
            (mark, i) =>
              validSpan(mark, duration) && (
                <div
                  key={i}
                  className="absolute inset-y-0 overflow-hidden rounded-lg border-r border-hairline bg-card p-2 text-xs whitespace-nowrap"
                  style={{ left: `${(mark.start / duration) * 100}%`, width: `${((mark.end - mark.start) / duration) * 100}%` }}
                >
                  <span className="block truncate">{mark.title}</span>
                  <span className="block text-ink-secondary">{timestamp(mark.end - mark.start)}</span>
                </div>
              ),
          )}
          <span
            className="absolute -inset-y-1 w-0.5 bg-brand"
            style={{ left: `${Math.max(0, Math.min(1, position / duration)) * 100}%` }}
          />
        </div>
        <Scale duration={duration} />
      </div>
      <div className="grid items-start gap-5 @2xl:grid-cols-2">
        <div className="min-w-0 rounded-2xl bg-surface-sunken p-4">
          <p className="mb-2 flex justify-between text-heading font-medium">
            {say.order}
            <span className="text-xs text-ink-secondary">{timestamp(duration)}</span>
          </p>
          <ol aria-live="polite" className="divide-y divide-hairline">
            {spans.map((mark, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2 py-3">
                <span className="grid size-7 place-items-center rounded-full bg-card text-xs">{num(i + 1)}</span>
                <span className="min-w-16 flex-1">
                  <span className="text-sm font-medium text-ink">{mark.title}</span>
                  <span className="block text-xs text-ink-secondary">
                    {say.length} · {timestamp(mark.end - mark.start)}
                  </span>
                </span>
                <span className="text-xs tabular-nums">{timestamp(mark.start)}</span>
                <GlyphButton
                  size="sm"
                  variant="ghost"
                  label={`${common.remove} ${mark.title}`}
                  onClick={() => {
                    change(spans.filter((item) => item !== mark));
                  }}
                >
                  <X />
                </GlyphButton>
              </li>
            ))}
          </ol>
          {!spans.length && common.empty}
        </div>
        <div className="min-w-0 space-y-3">
          <h4 className="text-heading font-medium">{say.add}</h4>
          {player}
          <Input label={say.chapter} value={title} onValueChange={setTitle} />
          <div className="flex flex-wrap items-end gap-2">
            <div className="w-32">
              <Input label={say.start} value={time} onValueChange={setTime} error={time ? issue || undefined : undefined} />
            </div>
            <Button variant="ghost" onClick={() => setTime(timestamp(position))}>
              {say.here} · {timestamp(position)}
            </Button>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              disabled={!!issue || !title.trim()}
              onClick={() => {
                change([...marks, { title: title.trim(), start }]);
                setTime("");
                setTitle("");
                setDone(false);
              }}
            >
              {say.add}
            </Button>
          </div>
        </div>
      </div>
      <FileActions>
        {!valid && (
          <span role="alert" className="mr-auto text-destructive">
            {say.invalid}
          </span>
        )}
        <GlyphButton
          label={common.undo}
          variant="ghost"
          disabled={!history.length}
          onClick={() => {
            setMarks(history[history.length - 1]);
            setHistory(history.slice(0, -1));
            setTitle("");
            setTime("");
            setDone(false);
          }}
        >
          <UndoArrow />
        </GlyphButton>
        <Button
          disabled={!valid || !spans.length || done || !!title.trim() || (!!time && !!issue)}
          onClick={() =>
            run(async () => {
              await onSave(spans.map(({ start, title }) => ({ start, title })));
              setDone(true);
            })
          }
        >
          {done ? common.saved : common.save}
        </Button>
      </FileActions>
    </Workspace>
  );
}
