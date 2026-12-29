import { useMemo, type CSSProperties, type ReactNode, type Ref } from "react";

import { usePlotWidth } from "@/house/controls/line-plot";
import { cn } from "@/lib/utils";
import { lanePath, lanesOf, STEP, turnPath, type Said } from "./talk-lanes";
import "@/styles/talk.css";

export const LANE_HEIGHT = 34;
/** A turn nobody has heard, drawn solid. */
const TURN = 10;

export interface TalkTrackProps {
  lines: readonly Said[];
  /** How long the call is, or has been so far, in seconds. */
  end: number;
  /** How loud the recording is along its length, 0 to 1. Without it the lanes say only who had the word. */
  peaks?: readonly number[];
  /** Whoever has the word right now. */
  speaking?: string;
  /** Points of the call to find again: each a line across the lanes. */
  marks?: readonly { id: string; seconds: number; open?: boolean }[];
  /** Everything is drawn as heard: a call that is still going has no part to come. */
  heard?: boolean;
  /** Receives `--at`, 0 to 1, from whoever plays the call. */
  ref?: Ref<HTMLDivElement>;
  /** Over the lanes, on their own width: what takes the pointer. */
  children?: ReactNode;
  className?: string;
}

/**
 * Who speaks and when, a lane each: turns, silences and one voice over the other are seen before anything is played. The
 * same drawing while the call goes on and once it is a recording. Decorative by itself: the conversation says it in words.
 */
export function TalkTrack({ lines, end, peaks, speaking, marks, heard, ref, children, className }: TalkTrackProps) {
  const { frame, width } = usePlotWidth();
  const count = Math.floor(width / STEP);
  const lanes = useMemo(() => lanesOf(lines, end, count, peaks), [lines, end, count, peaks]);
  return (
    <div ref={ref} data-heard={heard || undefined} className={cn("talk-track", className)} style={{ "--lane": `${LANE_HEIGHT}px` } as CSSProperties}>
      {lanes.some((lane) => lane.speaker) ? (
        <div className="talk-names">
          {lanes.map((lane) => <span key={lane.speaker} data-speaking={lane.speaker === speaking || undefined}>{lane.speaker}</span>)}
        </div>
      ) : null}
      <div ref={frame} className="talk-lanes">
        {(["talk-ahead", "talk-played"] as const).map((face) => (
          <div key={face} aria-hidden className={face}>
            {lanes.map((lane) => (
              <svg key={lane.speaker} width="100%" height={LANE_HEIGHT}>
                <path d={lanePath(peaks ? lane.bars : lane.bars.map(() => 0), LANE_HEIGHT)} />
                {peaks ? null : <path strokeWidth={TURN} d={turnPath(lane.bars, LANE_HEIGHT, TURN)} />}
              </svg>
            ))}
          </div>
        ))}
        {marks?.map((mark) => <i key={mark.id} aria-hidden className="talk-mark" data-open={mark.open || undefined} style={{ left: `${(mark.seconds / Math.max(end, 1)) * 100}%` }} />)}
        {children}
      </div>
    </div>
  );
}
