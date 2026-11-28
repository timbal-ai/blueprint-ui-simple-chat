import { useEffect, useRef } from "react";

import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

const WEIGHTS = [0.55, 0.85, 1, 0.75, 0.5];
const REST = 3;
const TRAVEL = 13;

export interface VoiceLevelProps {
  /** The level right now, 0 to 1. Read once per animation frame. */
  level: () => number;
  /** False holds the bars at rest: muted, connecting, reconnecting. */
  active: boolean;
  className?: string;
}

/**
 * The microphone's level as five bars that rise with the voice. Drawn
 * outside React (one style write per frame) and held still when the user
 * asked for less motion. Decorative: the status text beside it says the same.
 */
export function VoiceLevel({ level, active, className }: VoiceLevelProps) {
  const reduceMotion = useReducedMotion();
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
      {WEIGHTS.map((_, index) => (
        <span key={index} className="h-(--bar) w-0.5 rounded-full bg-current" />
      ))}
    </span>
  );
}
