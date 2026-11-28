/**
 * The status tones (`styles/surfaces.css`). A tone marks a state: `success`
 * done or healthy, `warning` needs attention, `danger` failed or blocked,
 * `info` in progress, `neutral` everything else. An element with
 * `data-tone` gets `bg-tone-bg`, `text-tone-fg` and `bg-tone-dot`.
 */
export type Tone = "neutral" | "success" | "warning" | "danger" | "info";
