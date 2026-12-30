import type { CSSProperties } from "react";

import { NAV } from "@/app/nav";
import "./home-page.css";

/** Nowhere else to go: a menu would list this page alone. */
const ALONE = NAV.flatMap(({ items }) => items).every(({ to }) => to === "/");

/** Timbal's mark is two cells, side by side, of one slanted grid. A cell in the mark's own units, and the step to the next. */
const CELL = "M0 174.6 211.6 28.4V287.2L0 433.4z";
const ACROSS = 211.6;
const DOWN = 258.8;
/** The cells that light up around the mark, by column and row from its left half: the nearest first, then outwards. */
const LIT = [
  [-1, 0], [2, 0], [0, -1], [1, 1], [-1, -1], [2, -1], [-2, 1], [3, 1], [-3, 0], [4, 0], [1, -2],
  [-2, -1], [3, -2], [-4, 1], [5, -1], [-1, -3], [-5, 0], [6, 1], [-4, -2], [5, 1], [-6, 1], [7, 0],
];

/**
 * A project nobody has asked for anything yet: Timbal's mark being put
 * together out of its own grid, and one line that says so. The shell stays off
 * the screen around it (`home-page.css`): no menu, header or assistant around
 * nothing. They come back by themselves with the first other place in
 * `app/nav.ts`, or with the product's start (`registry/starts.md`), which
 * takes this file's place.
 *
 * @placeholder
 * @job Hold the place of the first job until it is decided in DESIGN.md.
 * @see Timbal's mark, and that the project is being built.
 * @act None: the first job's screen replaces it.
 */
export default function HomePage() {
  return (
    <div data-slot={ALONE ? "blank-page" : undefined} className="flex flex-1 flex-col items-center justify-center gap-12 overflow-clip">
      <svg role="img" aria-label="Timbal" viewBox="0 27.5 424 406" fill="currentColor" className="h-10 overflow-visible text-ink">
        <defs>
          <pattern id="build-grid" patternUnits="userSpaceOnUse" x={-ACROSS / 2} y={174.6} width={ACROSS} height={DOWN}>
            {/* From the middle of one column to the middle of the next, so no line falls on the tile's edge. */}
            <path d="M105.8 0V258.8M0 185.7 105.8 112.6M105.8 0 211.6 -73.1M105.8 258.8 211.6 185.7" className="build-grid" />
          </pattern>
          <radialGradient id="build-out">
            <stop offset="0.1" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="build-words">
            <stop offset="0.5" stopColor="black" />
            <stop offset="1" stopColor="black" stopOpacity="0" />
          </radialGradient>
          {/* It fades outwards, and leaves the words a clear ground. */}
          <mask id="build-fade" maskUnits="userSpaceOnUse" x="-3000" y="-1500" width="6424" height="3460">
            <ellipse cx="211.6" cy="230.5" rx="2900" ry="1500" fill="url(#build-out)" />
            <ellipse cx="211.6" cy="1040" rx="1500" ry="420" fill="url(#build-words)" />
          </mask>
        </defs>
        <g mask="url(#build-fade)" className="build-field">
          <rect x="-3000" y="-1500" width="6424" height="3460" fill="url(#build-grid)" />
          {LIT.map(([column, row], index) => (
            <path
              key={index}
              d={CELL}
              transform={`translate(${column * ACROSS} ${row * DOWN})`}
              className="build-cell"
              style={{ "--turn": index } as CSSProperties}
            />
          ))}
        </g>
        {/* The left half runs a little under the right one, so no seam shows once they meet. */}
        <path d="M.61 174.66 213.53 27.58 213.18 172.65H219V282L210.03 288.38 0 433.45z" className="build-half" />
        <path d="M213.18 172.65 423.21 27.58 422.6 286.37 209.68 433.45 210.03 288.38z" className="build-half" />
      </svg>
      {ALONE ? (
        <p data-slot="shimmer" className="relative text-sm font-medium">
          Building your project
        </p>
      ) : null}
    </div>
  );
}
