/**
 * The measuring behind the scrollbar layer (`scrollbar-layer.tsx`): which
 * element scrolls, where its thumb goes, how long it is. Nothing here touches
 * the DOM beyond reading it.
 */

export type Axis = "x" | "y";

/** The thumb's hit box across the track: wide enough to grab, the drawn bar is narrower. */
export const HIT = 14;
/** The gap between the thumb and the scroller's edge. */
const INSET = 4;
const MIN_THUMB = 36;

export type Box = { left: number; top: number; right: number; bottom: number };

/** Where a thumb sits and what it stands for, in viewport pixels. */
export type ThumbGeometry = {
  /** The hit box, along the scroller's right edge (`y`) or bottom edge (`x`). */
  left: number;
  top: number;
  width: number;
  height: number;
  /** The thumb's length along its axis, the room it travels in, and where it is in that room. */
  length: number;
  track: number;
  offset: number;
  /** Pixels of content for each pixel the thumb travels. */
  ratio: number;
  /** On the rail's dark ground, whatever the theme is. */
  dark: boolean;
};

export const viewportScroller = () => document.scrollingElement ?? document.documentElement;

/** The document's scroll is locked (a dialog sets `overflow: hidden` on the root) or has nowhere to go. */
function viewportOverflow(axis: Axis): boolean {
  const root = document.documentElement;
  let value = getComputedStyle(root)[axis === "y" ? "overflowY" : "overflowX"];
  // `visible` on the root hands the body's value to the viewport.
  if (value === "visible") value = getComputedStyle(document.body)[axis === "y" ? "overflowY" : "overflowX"];
  return value !== "hidden" && value !== "clip";
}

/** Whether `el` scrolls along `axis` right now: it overflows and its `overflow` lets a person move it. */
export function scrolls(el: Element, axis: Axis): boolean {
  const content = axis === "y" ? el.scrollHeight : el.scrollWidth;
  const room = axis === "y" ? el.clientHeight : el.clientWidth;
  if (content <= room + 1) return false;
  if (el === viewportScroller()) return viewportOverflow(axis);
  const value = getComputedStyle(el)[axis === "y" ? "overflowY" : "overflowX"];
  return value === "auto" || value === "scroll" || value === "overlay";
}

/** The element a `scroll` event came from: the document's scroll is the root's. */
export function scrollerOf(target: EventTarget | null): Element | null {
  if (target === document || target === window) return viewportScroller();
  return target instanceof Element ? target : null;
}

const px = (value: string) => Number.parseFloat(value) || 0;

/** The scroller's own box, or the window for the document. */
function boxOf(el: Element): Box {
  if (el === viewportScroller()) return { left: 0, top: 0, right: document.documentElement.clientWidth, bottom: document.documentElement.clientHeight };
  const { left, top, right, bottom } = el.getBoundingClientRect();
  return { left, top, right, bottom };
}

/** The part of the scroller that is on screen: it is clipped by every ancestor that clips and by the window. */
function visibleBox(el: Element, own: Box): Box {
  const out = { ...own };
  out.left = Math.max(out.left, 0);
  out.top = Math.max(out.top, 0);
  out.right = Math.min(out.right, document.documentElement.clientWidth);
  out.bottom = Math.min(out.bottom, document.documentElement.clientHeight);
  for (let parent = el.parentElement; parent; parent = parent.parentElement) {
    const style = getComputedStyle(parent);
    if (style.overflowX === "visible" && style.overflowY === "visible") continue;
    const box = parent.getBoundingClientRect();
    out.left = Math.max(out.left, box.left);
    out.top = Math.max(out.top, box.top);
    out.right = Math.min(out.right, box.right);
    out.bottom = Math.min(out.bottom, box.bottom);
  }
  return out;
}

/**
 * How round the scroller's corner looks: its own radius, or that of a card around it that ends
 * at the same edge (a frame that clips a plain scroller to its corner).
 */
function cornerRadius(el: Element, own: Box, corner: "TopRight" | "BottomRight" | "BottomLeft"): number {
  const right = corner !== "BottomLeft";
  const top = corner === "TopRight";
  let radius = 0;
  let node: Element | null = el;
  for (let depth = 0; node && depth < 4; depth += 1, node = node.parentElement) {
    if (node !== el) {
      const box = node.getBoundingClientRect();
      const flushSide = right ? Math.abs(box.right - own.right) <= 1.5 : Math.abs(box.left - own.left) <= 1.5;
      const flushEnd = top ? Math.abs(box.top - own.top) <= 1.5 : Math.abs(box.bottom - own.bottom) <= 1.5;
      if (!flushSide || !flushEnd) break;
    }
    radius = Math.max(radius, px(getComputedStyle(node)[`border${corner}Radius`]));
  }
  return radius;
}

/** How far a thumb stays from a rounded end: it follows the curve instead of poking past it. */
const along = (radius: number) => Math.max(INSET, Math.round(radius * 0.6));

/**
 * The thumb of `el` along `axis`, or null when it has nothing to show or it
 * would be out of sight. `origin` is the layer's own corner in the window
 * (zero unless the layer lives inside a transformed element).
 */
export function measureThumb(el: Element, axis: Axis, origin: { left: number; top: number }): ThumbGeometry | null {
  if (!el.isConnected || !scrolls(el, axis)) return null;
  const root = el === viewportScroller();
  const own = boxOf(el);
  if (own.right - own.left < 24 || own.bottom - own.top < 24) return null;
  const style = root ? null : getComputedStyle(el);
  const border = (side: "Top" | "Right" | "Bottom" | "Left") => (style ? px(style[`border${side}Width`]) : 0);
  const visible = visibleBox(el, own);

  const client = axis === "y" ? el.clientHeight : el.clientWidth;
  const content = axis === "y" ? el.scrollHeight : el.scrollWidth;
  const position = axis === "y" ? el.scrollTop : el.scrollLeft;

  // The track runs along the edge, between the corners.
  const start = axis === "y" ? own.top + border("Top") : own.left + border("Left");
  const end = axis === "y" ? own.bottom - border("Bottom") : own.right - border("Right");
  const startRadius = axis === "y" ? cornerRadius(el, own, "TopRight") : cornerRadius(el, own, "BottomLeft");
  const endRadius = axis === "y" ? cornerRadius(el, own, "BottomRight") : cornerRadius(el, own, "BottomRight");
  const from = start + along(startRadius);
  const to = end - along(endRadius);
  const track = to - from;
  if (track < MIN_THUMB / 2) return null;
  const length = Math.min(track, Math.max(MIN_THUMB, (client / content) * track));
  const range = content - client;
  const offset = range > 0 ? (Math.min(Math.max(position, 0), range) / range) * (track - length) : 0;
  const ratio = track - length > 0 ? range / (track - length) : 0;

  // The cross-axis position: the scroller's inner right (`y`) or bottom (`x`) edge, or the edge of what clips it
  // when a frame around the scroller is a little smaller than the scroller itself.
  const edge =
    axis === "y" ? Math.min(own.right - border("Right"), visible.right) : Math.min(own.bottom - border("Bottom"), visible.bottom);
  const cross = edge - HIT;
  if (cross < (axis === "y" ? visible.left : visible.top) - 1) return null;

  // Only the part of the thumb that is on screen is drawn.
  const lo = axis === "y" ? visible.top : visible.left;
  const hi = axis === "y" ? visible.bottom : visible.right;
  const thumbStart = Math.max(from + offset, lo);
  const thumbEnd = Math.min(from + offset + length, hi);
  if (thumbEnd - thumbStart < 12) return null;

  const dark = Boolean(el.closest('[data-slot="rail"]'));
  return axis === "y"
    ? { left: cross - origin.left, top: thumbStart - origin.top, width: HIT, height: thumbEnd - thumbStart, length, track, offset, ratio, dark }
    : { left: thumbStart - origin.left, top: cross - origin.top, width: thumbEnd - thumbStart, height: HIT, length, track, offset, ratio, dark };
}

/**
 * The innermost scroller from `target` up whose right edge the pointer is
 * within `edge` pixels of. Only the vertical bar is ever drawn: a sideways
 * scroller says it has more with a fade (`scroll-edges.ts`), not a thumb.
 */
export function scrollersAtEdge(target: Element, x: number, y: number, edge: number): { el: Element; axis: Axis }[] {
  const root = viewportScroller();
  for (let el: Element | null = target; el; el = el.parentElement) {
    const box = el === document.documentElement ? boxOf(root) : el.getBoundingClientRect();
    const scroller = el === document.documentElement ? root : el;
    if (x <= box.right && x >= box.right - edge && y >= box.top && y <= box.bottom && scrolls(scroller, "y")) return [{ el: scroller, axis: "y" }];
  }
  return [];
}
