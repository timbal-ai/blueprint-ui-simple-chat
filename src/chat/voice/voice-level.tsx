import { useCallback, useRef, type CSSProperties } from "react";

import { useVoiceLevel } from "@/chat/voice/use-voice-level";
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
 * The voice on the call as five bars that rise with it: the person's while
 * they speak, the agent's while it answers. Drawn outside React (one style
 * write per frame) and held still when the person asked for less motion.
 * Decorative: the status beside it says the same.
 */
export function VoiceLevel({ level, active, className }: VoiceLevelProps) {
  const barsRef = useRef<HTMLSpanElement>(null);
  const draw = useCallback((value: number) => {
    const bars = [...(barsRef.current?.children ?? [])] as HTMLElement[];
    bars.forEach((bar, index) => bar.style.setProperty("--bar", `${REST + Math.min(value, 1) * WEIGHTS[index] * TRAVEL}px`));
  }, []);
  useVoiceLevel(level, active, draw);

  return (
    <span ref={barsRef} aria-hidden data-slot="voice-level" className={cn("flex h-4 shrink-0 items-center gap-0.5", active ? "text-brand" : "text-ink-disabled", className)}>
      {WEIGHTS.map((weight) => (
        <span key={weight} style={AT_REST} className="h-(--bar) w-0.5 rounded-full bg-current" />
      ))}
    </span>
  );
}
