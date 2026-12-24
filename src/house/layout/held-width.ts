/**
 * What a sideways frame does when the copilot docks. The panel takes its room
 * from the page's right, and content that fits itself to the width (a table, a
 * week, a board) would be drawn again on every frame of the opening: columns
 * gone, lines wrapped, rows of another height. So a frame as wide as the page
 * keeps for its content the width it has with the panel closed. The panel then
 * covers the end of it, under the frame's fade, and nothing in it moves
 * (`[data-held]` in `styles/scrollbars.css`).
 */

/** What the page's padding and a card's inset may take from a frame that still runs the page's width (px). */
const INSET = 96;

const px = (value: string) => Number.parseFloat(value) || 0;

/** The held width, steady while the panel travels: a fraction of a pixel in the sum never moves the content. */
export function settle(sum: number, was: number | null): number {
  return was !== null && Math.abs(sum - was) < 1 ? was : Math.round(sum * 100) / 100;
}

/** The room the docked copilot takes from the page now: 0 while it is closed, below `lg` or outside the shell. */
function coveredRoom(frame: HTMLElement): number {
  const row = frame.closest('[data-slot="stage-row"]');
  const column = frame.closest('[data-slot="page-column"]');
  return row && column ? row.getBoundingClientRect().width - column.getBoundingClientRect().width : 0;
}

/**
 * How much of that room the frame loses. All of it when it runs the page's
 * width, less where a cap above it already held it narrower. `null` for a frame
 * that shares its row or may come to (a grid, a row that wraps): what it had
 * with the panel closed cannot be told from here, so it answers to its width.
 */
function lostRoom(frame: HTMLElement, covered: number): number | null {
  const page = frame.closest<HTMLElement>('[data-slot="page"]');
  if (!page || page.clientWidth - frame.clientWidth > INSET || frame.closest("[data-shares-row]")) return null;
  let lost = covered;
  for (let node: HTMLElement | null = frame; node && node !== page.parentElement; node = node.parentElement) {
    const { maxWidth, display, flexWrap } = getComputedStyle(node);
    if (node !== frame && node.childElementCount > 1 && (display.endsWith("grid") || (display.endsWith("flex") && flexWrap !== "nowrap"))) return null;
    if (maxWidth.endsWith("px")) lost = Math.min(lost, Math.max(0, px(maxWidth) - node.offsetWidth));
  }
  return lost;
}

/**
 * Content with a width of its own has nothing to hold: a row of pills or a
 * drawing narrower than its frame, slides that turn a page at a time.
 * `closed` is the frame's width with the panel closed. In the first frame of
 * the opening, what fills its frame has already followed it (`room`) and what
 * stands alone has not; on a page that loads docked only `room` is known.
 */
function standsAlone(frame: HTMLElement, room: number, closed: number): boolean {
  if (getComputedStyle(frame).scrollSnapType !== "none") return true;
  const only = frame.childElementCount === 1 ? frame.firstElementChild : null;
  if (!only) return false;
  const { width } = only.getBoundingClientRect();
  return Math.abs(width - room) > 1 && width < closed - 1;
}

/** The width a frame's content is held at, or `null` when it answers to the frame. */
export function heldWidth(frame: HTMLElement): number | null {
  return frame.hasAttribute("data-held") ? px(frame.style.getPropertyValue("--held-width")) : null;
}

/** Keeps `data-held` and `--held-width` on a frame true for as long as it is on the page. It is set before the browser paints. */
export function holdWidth(frame: HTMLElement): () => void {
  let seenClosed = false;
  // Settled as the panel starts to open, and asked again only after it closes.
  let alone: boolean | null = null;
  const letGo = () => {
    frame.removeAttribute("data-held");
    frame.style.removeProperty("--held-width");
  };
  const measure = () => {
    const covered = coveredRoom(frame);
    if (covered < 1) {
      seenClosed = true;
      alone = null;
      return letGo();
    }
    const lost = lostRoom(frame, covered);
    if (lost === null || lost < 1) return letGo();
    const { width, paddingLeft, paddingRight } = getComputedStyle(frame);
    const room = px(width) - px(paddingLeft) - px(paddingRight);
    alone ??= standsAlone(frame, room, seenClosed ? room + lost : room);
    if (alone) return letGo();
    const was = heldWidth(frame);
    const next = settle(room + lost, was);
    if (next === was) return;
    frame.style.setProperty("--held-width", `${next}px`);
    frame.setAttribute("data-held", "");
  };
  measure();
  if (typeof ResizeObserver === "undefined") return () => undefined;
  const observer = new ResizeObserver(measure);
  observer.observe(frame);
  return () => observer.disconnect();
}
