import { clock } from "@/house/format";

/** All recording positions are integral milliseconds, exclusive at the right edge. */
export interface Span {
  start: number;
  end: number;
}
export interface Cue extends Span {
  text: string;
  speaker?: string;
  number?: number;
}
export interface Chapter {
  start: number;
  title: string;
}

export function timestamp(ms: number) {
  return clock(ms) + (ms % 1000 ? `.${String(ms % 1000).padStart(3, "0")}` : "");
}

export function parseTime(input: string) {
  const parts = input.trim().replace(",", ".").split(":");
  if (
    parts.length > 3 ||
    !parts.every((p, i) => (i === parts.length - 1 ? /^\d+(\.\d{1,3})?$/ : /^\d+$/).test(p) && (!i || Number(p) < 60))
  )
    return NaN;
  return Math.round(parts.reduce((sum, part) => sum * 60 + Number(part), 0) * 1000);
}

export function validSpan({ start, end }: Span, duration: number) {
  return Number.isSafeInteger(start) && Number.isSafeInteger(end) && start >= 0 && start < end && end <= duration;
}

export function overlap(a: Span, b: Span) {
  return Math.max(0, Math.min(a.end, b.end) - Math.max(a.start, b.start));
}

export function chapterSpans(marks: readonly Chapter[], duration: number) {
  const sorted = [...marks].sort((a, b) => a.start - b.start);
  return sorted.map((mark, i) => ({ ...mark, end: sorted[i + 1]?.start ?? duration }));
}

export function firstSentence(lines: readonly Cue[], range: Span) {
  const text = lines
    .filter((line) => overlap(line, range) > 0)
    .map((line) => line.text.trim())
    .join(" ");
  return text.match(/^[^.!?]*[.!?]/)?.[0] ?? text;
}
