/**
 * The JS mirror of `styles/transitions.css` (transitions.dev's scale), for
 * anything driven by `motion/react`. CSS surfaces read the tokens directly.
 * Change a token there, then its twin here.
 *
 * Match on usage, never on the nearest number: a tab thumb moves on the tabs
 * recipe because it is a tab thumb, not because 250ms looked about right.
 */
import type { Transition } from "motion/react";

/** Dropdown and modal close, text swap, tooltip appear. */
export const DURATION_QUICK = 0.15;
/** Icon swap, dropdown and modal open, tabs sliding. */
export const DURATION_FAST = 0.25;

/** The default for surface motion: open and close, slide, resize, position. */
export const EASE_SMOOTH_OUT = [0.22, 1, 0.36, 1] as const;

const INSTANT: Transition = { duration: 0 };

/** Tabs sliding: the thumb of a segmented control or the underline of a tab strip. */
export function tabsTransition(reduce: boolean | null): Transition {
  return reduce ? INSTANT : { duration: DURATION_FAST, ease: EASE_SMOOTH_OUT };
}

/** A value changing in place (a level meter, a progress fill): quick, no overshoot. */
export function quickTransition(reduce: boolean | null): Transition {
  return reduce ? INSTANT : { duration: DURATION_QUICK, ease: EASE_SMOOTH_OUT };
}
