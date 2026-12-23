import { useEffect, useRef, type CSSProperties } from "react";

import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

/** How far each of the five bars follows the level: the middle one the most. */
const WEIGHTS = [0.55, 0.85, 1, 0.75, 0.5];
/** A bar at rest, and how much taller it gets at full level, in pixels. */
const REST = 3;
const TRAVEL = 13;
const AT_REST = { "--bar": `${REST}px` } as CSSProperties;

export interface VoiceLevelProps {
  /** The level right now, 0 to 1. Read once per animation frame. */
  level: () => number;
  /** False holds the bars at rest and grey: muted, connecting, reconnecting. */
  active: boolean;
  className?: string;
}

/**
 * The microphone's level as five bars that rise with the voice. Drawn
 * outside React (one style write per frame) and held still when the person
 * asked for less motion. Decorative: the status beside it says the same.
 */
export function VoiceLevel({ level, active, className }: VoiceLevelProps) {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const barsRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const bars = [...(barsRef.current?.children ?? [])] as HTMLElement[];
    const draw = (value: number) => bars.forEach((bar, index) => bar.style.setProperty("--bar", `${REST + Math.min(value, 1) * WEIGHTS[index] * TRAVEL}px`));
    if (!active || reduceMotion) return draw(0);
    let frame = 0;
    let smooth = 0;
    const tick = () => {
      // Ease towards the reading, so the bars breathe instead of flickering.
      smooth += (Math.min(level() * 2.2, 1) - smooth) * 0.35;
      draw(smooth);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [level, active, reduceMotion]);

  return (
    <span ref={barsRef} aria-hidden data-slot="voice-level" className={cn("flex h-4 shrink-0 items-center gap-0.5", active ? "text-brand" : "text-ink-disabled", className)}>
      {WEIGHTS.map((weight) => (
        <span key={weight} style={AT_REST} className="h-(--bar) w-0.5 rounded-full bg-current" />
      ))}
    </span>
  );
}
