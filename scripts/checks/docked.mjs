/**
 * The docked copilot covers the end of a table, a board or a calendar as wide
 * as the page; it never squeezes it (`src/house/layout/held-width.ts`). Read
 * before and after it opens: the same columns, and rows of the same height.
 */

/** Runs in the page: every sideways frame, whether it is held, and the measures a squeeze would change. */
export function wideFrames() {
  const size = (el) => Math.round(el.getBoundingClientRect().height);
  return [...document.querySelectorAll('[data-slot="page-sheet"] [data-slot="side-scroll"]')].map((frame) => ({
    name: frame.getAttribute("aria-label") ?? frame.querySelector("[aria-label]")?.getAttribute("aria-label") ?? frame.className.slice(0, 40),
    held: frame.hasAttribute("data-held"),
    columns: frame.querySelectorAll(":scope > table > thead th, :scope > .board-lane").length,
    rows: [...frame.querySelectorAll(":scope > table > tbody > tr, :scope > .board-lane, :scope > :only-child")].map(size),
  }));
}

/** What changed in a frame that was to be covered. */
export function squeezedFrames(closed, open) {
  if (closed.length !== open.length) return [];
  return open.flatMap((now, index) => {
    const was = closed[index];
    if (!now.held) return [];
    if (now.columns !== was.columns) return [`docking the copilot squeezes "${now.name}": ${was.columns} columns, then ${now.columns}`];
    const moved = now.rows.filter((height, row) => Math.abs(height - (was.rows[row] ?? height)) > 1).length;
    return moved ? [`docking the copilot squeezes "${now.name}": ${moved} of its rows change height`] : [];
  });
}
