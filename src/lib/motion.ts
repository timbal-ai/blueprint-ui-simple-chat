/**
 * The JS mirror of `styles/transitions.css`, for anything driven by
 * `motion/react`. CSS surfaces read the tokens directly. Change a token
 * there, then its twin here.
 */

/** Dropdown and modal close, text swap, tooltip appear: `--duration-quick`. */
export const DURATION_QUICK = 0.15;
/** Icon swap, a row of activity arriving: `--duration-fast`. */
export const DURATION_FAST = 0.25;

/** The one curve every surface moves on: leaves fast, settles long, never overshoots. */
export const EASE_SMOOTH_OUT = [0.32, 0.72, 0, 1] as const;
