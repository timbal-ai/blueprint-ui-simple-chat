import { activeLine } from "./model";

/** A line of a call: who said it and when, from the start of the recording. */
export interface Said {
  seconds: number;
  speaker: string;
  text: string;
}

export interface Lane {
  speaker: string;
  /** One value a bar, 0 to 1. A 0 is silence. */
  bars: number[];
}

/** From the start of one bar to the start of the next, and how wide it is drawn. */
export const STEP = 4;
/** Letters a voice says in a second: where a line ends when only its start is known. */
const PACE = 14;
/** Until when a line is being said: the next one's start at most, and no longer than its words take. */
export function saidUntil(lines: readonly Said[], index: number, end: number) {
  const { seconds, text } = lines[index];
  return Math.min(lines[index + 1]?.seconds ?? end, seconds + Math.max(1.2, text.length / PACE));
}

/**
 * A lane a speaker, in the order they come in, as `count` bars from the start of the call to `end`. With the recording's
 * `peaks` a bar is as tall as the voice was; without them a 1 says only that somebody was talking (`turnPath`).
 */
export function lanesOf(lines: readonly Said[], end: number, count: number, peaks?: readonly number[]): Lane[] {
  const speakers = lines.length ? [...new Set(lines.map((line) => line.speaker))] : [""];
  const lanes = speakers.map((speaker) => ({ speaker, bars: Array.from({ length: Math.max(0, count) }, () => 0) }));
  for (let bar = 0; bar < count; bar++) {
    // A bar that reaches into a line is that line's: its first syllable must not land on the lane of whoever spoke before.
    const at = ((bar + 1) / count) * end;
    const index = Math.max(0, activeLine(lines, at));
    const line = lines[index];
    const lane = lanes[line ? speakers.indexOf(line.speaker) : 0];
    if (peaks?.length) lane.bars[bar] = loudest(peaks, bar / count, (bar + 1) / count);
    else if (!line || (at >= line.seconds && at < saidUntil(lines, index, end))) lane.bars[bar] = 1;
  }
  return lanes;
}

function loudest(peaks: readonly number[], from: number, to: number) {
  const first = Math.min(peaks.length - 1, Math.floor(from * peaks.length));
  return Math.max(...peaks.slice(first, Math.max(first + 1, Math.floor(to * peaks.length))));
}

/** A lane as one path of round-ended strokes: silence is a dot, so a lane is a line even where nobody speaks. */
export function lanePath(bars: readonly number[], height: number) {
  const middle = height / 2;
  return bars.map((bar, index) => {
    const half = Math.max(0.01, (Math.min(1, bar) * (height - 2)) / 2);
    return `M${index * STEP + STEP / 2} ${(middle - half).toFixed(1)}v${(half * 2).toFixed(2)}`;
  }).join("");
}

/** A lane nobody has heard: each turn a solid stretch, as long as it took. A voice's bars would claim a loudness that is not known. */
export function turnPath(bars: readonly number[], height: number, thick: number) {
  let path = "";
  for (let from = bars.findIndex(Boolean); from >= 0 && from < bars.length;) {
    let to = from;
    while (bars[to + 1]) to++;
    // The round ends stay inside the turn.
    path += `M${from * STEP + thick / 2} ${height / 2}h${Math.max(0.01, (to - from + 1) * STEP - thick).toFixed(1)}`;
    from = bars.findIndex((bar, index) => index > to && bar > 0);
  }
  return path;
}
