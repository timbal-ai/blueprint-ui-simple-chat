import type { CSSProperties } from "react";

import type { BadgeTone } from "@/stacks/ui/badge";

/**
 * The colours a state is said in. Five tones carry a meaning (`info` is under
 * way; the brand blue is never a state); three more hues tell apart the states
 * a set needs beyond them.
 */
export type Tone = "neutral" | "info" | "success" | "warning" | "danger" | "violet" | "teal" | "orange";

/**
 * The mark before a state's word: `none` a ring (not started, or waiting on a
 * person), `partial` a ring with a bar across (under way), `complete` a filled disc
 * (done, settled), `alert` a larger disc with a "!" (late, failed, lapsed).
 */
export type Progress = "none" | "partial" | "complete" | "alert";

/**
 * How loudly a state is said. `filled` is the tone's chip, for what a person
 * has to act on. Two steps of it, in one yellow: `warning` waits (the light
 * chip and a ring), `danger` is already late, failed or lapsed (the full
 * yellow, the "!" and a heavier word), so the second is found first in a long
 * list. `quiet` is the grey chip for the normal course of things (new,
 * planned, under way, done), with only its small mark in the tone's colour.
 */
export type Emphasis = "filled" | "quiet";

export interface StateDef {
  /** The word the state is written with, everywhere. */
  label: string;
  tone: Tone;
  /** Left out, the tone decides: blue under way, amber waiting, red the "!", the rest settled. */
  progress?: Progress;
  /** Left out, the tone decides: amber, red and orange are filled, the rest quiet. */
  emphasis?: Emphasis;
  /** What the state means, for a legend or a tooltip. */
  hint?: string;
}

/** The project's states, typed by their keys: `src/app/states.ts` is written with it. */
export function defineStates<K extends string>(states: Record<K, StateDef>): Record<K, StateDef> {
  return states;
}

export function progressOf(state: { tone: Tone; progress?: Progress }): Progress {
  if (state.progress) return state.progress;
  if (state.tone === "info") return "partial";
  if (state.tone === "warning") return "none";
  if (state.tone === "danger") return "alert";
  return "complete";
}

export function emphasisOf(state: { tone: Tone; emphasis?: Emphasis }): Emphasis {
  if (state.emphasis) return state.emphasis;
  return state.tone === "warning" || state.tone === "danger" || state.tone === "orange" ? "filled" : "quiet";
}

const BADGE: Record<Tone, BadgeTone> = {
  neutral: "neutral",
  info: "accent",
  success: "success",
  warning: "warning",
  danger: "danger",
  violet: "neutral",
  teal: "neutral",
  orange: "neutral",
};

/** the base's `Badge` tone for a house tone; a hue with no badge tone of its own brings its fill and word. */
export function badgeTone(tone: Tone): { tone: BadgeTone; style?: CSSProperties } {
  if (BADGE[tone] !== "neutral" || tone === "neutral") return { tone: BADGE[tone] };
  return {
    tone: "neutral",
    style: { "--tone-soft": `var(--tone-${tone}-chip)`, "--tone-text": `var(--tone-${tone}-chip-on)`, "--tone": `var(--tone-${tone}-chip-on)` } as CSSProperties,
  };
}

/** A key the API sends, as words: "in_review" → "In review". For a state the project has not named yet. */
export function humanize(key: string): string {
  const text = key.replace(/[_-]+/g, " ").trim();
  return text ? text[0].toUpperCase() + text.slice(1) : key;
}
