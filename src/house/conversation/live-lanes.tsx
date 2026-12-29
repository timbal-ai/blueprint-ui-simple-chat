import { useEffect, useRef, type CSSProperties } from "react";

import { usePlotWidth } from "@/house/controls/line-plot";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { lanePath, STEP } from "./talk-lanes";
import { LANE_HEIGHT } from "./talk-track";
import "@/styles/talk.css";

/** The sound of a call that is in this tab. */
export interface LiveVoice {
  /** Everybody in the call, a lane each. */
  speakers: readonly string[];
  /** Whoever has the word now, and nobody while the call connects or somebody thinks. */
  speaking?: string;
  /** How loud it is right now, 0 to 1. Read as the call is drawn, never kept. */
  level: () => number;
}

/** How often a bar enters: the lanes hold about fifteen seconds on a phone and forty on a wide page. */
const BEAT = 110;
/** Speech is quiet on a meter: a normal voice should fill its lane. */
const GAIN = 2.2;

/**
 * A call as it sounds: every voice enters by the right on its own lane and moves away, the same drawing its recording has
 * afterwards. Outside React, one write a frame. Decorative: who speaks is said beside it.
 */
export function LiveLanes({ voice, active = true, className }: { voice: LiveVoice; active?: boolean; className?: string }) {
  const { frame, width } = usePlotWidth();
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  const now = useRef(voice);
  const kept = useRef<number[][]>([]);
  useEffect(() => {
    now.current = voice;
  }, [voice]);

  useEffect(() => {
    const paths = [...(frame.current?.querySelectorAll("path") ?? [])];
    const count = Math.ceil(width / STEP) + 1;
    const bars = paths.map((_, lane) => {
      const before = (kept.current[lane] ?? []).slice(-count);
      return [...Array.from({ length: count - before.length }, () => 0), ...before];
    });
    kept.current = bars;
    const write = () => paths.forEach((path, lane) => path.setAttribute("d", lanePath(bars[lane], LANE_HEIGHT)));
    write();
    if (!active || !width) return;
    let loud = 0;
    let beat = performance.now();
    let request = requestAnimationFrame(function follow(time) {
      const { level, speakers, speaking } = now.current;
      loud = Math.max(loud, Math.min(1, level() * GAIN));
      const due = Math.min(count, Math.floor((time - beat) / BEAT));
      if (due > 0) {
        bars.forEach((lane, index) => {
          // Back from another tab, what was not heard is left blank.
          for (let left = due; left > 0; left--) lane.push(speakers[index] === speaking && left < 3 ? Math.sqrt(loud) : 0);
          lane.splice(0, due);
        });
        loud = 0;
        beat = time - ((time - beat) % BEAT);
        write();
      }
      // Between two bars the lanes keep moving, unless less motion was asked for.
      if (!still) paths.forEach((path) => path.setAttribute("transform", `translate(${(-((time - beat) / BEAT) * STEP).toFixed(2)} 0)`));
      request = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(request);
  }, [frame, width, active, still, voice.speakers.length]);

  return (
    <div data-heard data-slot="live-lanes" className={cn("talk-track", className)} style={{ "--lane": `${LANE_HEIGHT}px` } as CSSProperties}>
      <div className="talk-names">
        {voice.speakers.map((speaker) => <span key={speaker} data-speaking={speaker === voice.speaking || undefined}>{speaker}</span>)}
      </div>
      <div ref={frame} aria-hidden className="talk-lanes">
        <div className="talk-live">
          {voice.speakers.map((speaker) => <svg key={speaker} width="100%" height={LANE_HEIGHT}><path /></svg>)}
        </div>
      </div>
    </div>
  );
}
