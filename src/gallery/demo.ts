import type { ReactNode } from "react";

/** One way a piece can look: its content, a loading skeleton, an empty result, an error. */
export interface DemoState {
  /** Stable id, used in the URL (`?state=loading`). */
  id: string;
  label: string;
  /** Frame height in px, for pieces that fill their container (a map, a board, a schedule). */
  height?: number;
  /** A state that covers the page (an open dialog): shown only on its own, at `?state=<id>`. */
  solo?: boolean;
  render: () => ReactNode;
}

/**
 * What a `demos/<layer>/<name>.demo.tsx` file exports by default. A demo shows
 * one piece in every state it has. Its data is demo data and lives in the demo
 * file, never in the piece.
 */
export interface Demo {
  title: string;
  /** One line: the job this piece does. */
  summary: string;
  states: DemoState[];
}
