import type { PointerEvent, WheelEvent } from "react";

import { measureThumb, scrollerOf, scrollersAtEdge, scrolls, type Axis, type ThumbGeometry } from "./scrollbar-geometry";

/** How long a thumb stays after the scroller stops, and how long it takes to fade (a little over the CSS transition). */
const AWAKE = 900;
const FADE = 400;
/** The pointer wakes a scroller's thumb when it is this close to its edge. */
const EDGE = 16;
/** The one bar is the vertical one. What runs on sideways has no bar: it fades on the side that has more (`scroll-edges.ts`). */
const AXES = ["y"] as const satisfies readonly Axis[];

export type ThumbView = ThumbGeometry & { key: string; el: Element; axis: Axis; awake: boolean };
export type Snapshot = { thumbs: ThumbView[]; host: HTMLElement | null };

type Wake = { x: number; y: number };
type Hold = { el: Element; axis: Axis; by: "edge" | "thumb" | "drag" };
type Drag = { el: Element; axis: Axis; start: number; from: number; ratio: number };

/** A modal `<dialog>` lives in the top layer, above anything with a z-index: the thumbs go inside it while it is open. */
function modalDialog(): HTMLDialogElement | null {
  let found: HTMLDialogElement | null = null;
  for (const dialog of document.querySelectorAll<HTMLDialogElement>("dialog[open]")) {
    try {
      if (dialog.matches(":modal")) found = dialog;
    } catch {
      return null;
    }
  }
  return found;
}

/**
 * The one scrollbar of the whole app, vertical. The browser's own bars are gone
 * (`styles/scrollbars.css`); this listens to every scroller at once, knows
 * which are awake (scrolled a moment ago, or with the pointer at their edge),
 * and tells the layer where to draw each thumb. It holds no React state: the
 * layer renders what `emit` hands it.
 */
export function createScrollbars(emit: (snapshot: Snapshot) => void, origin: () => { left: number; top: number }, isOwn: (node: Node) => boolean) {
  const awake = new Map<Element, Wake>();
  const last = new WeakMap<Element, { x: number; y: number }>();
  const ids = new WeakMap<Element, number>();
  let counter = 0;
  let hold: Hold | null = null;
  let drag: Drag | null = null;
  let pointer: { x: number; y: number; target: EventTarget | null } | null = null;
  let frame = 0;
  let hoverFrame = 0;
  let timer = 0;

  const idOf = (el: Element) => {
    let id = ids.get(el);
    if (id === undefined) ids.set(el, (id = ++counter));
    return id;
  };

  const refresh = () => {
    const now = performance.now();
    const thumbs: ThumbView[] = [];
    let next = Infinity;
    for (const [el, wake] of awake) {
      // The thumb lives in a portal, outside its scroller. It must stop
      // intercepting presses as soon as a menu closes or a sheet covers it.
      if (!el.isConnected || el.closest("[inert]")) {
        awake.delete(el);
        if (hold?.el === el) hold = null;
        if (drag?.el === el) drag = null;
        continue;
      }
      let alive = false;
      for (const axis of AXES) {
        const held = hold?.el === el && hold.axis === axis;
        const live = held || wake[axis] > now;
        if (!live && wake[axis] + FADE <= now) continue;
        alive = true;
        const geometry = measureThumb(el, axis, origin());
        if (!geometry) continue;
        thumbs.push({ ...geometry, key: `${idOf(el)}:${axis}`, el, axis, awake: live });
        if (!held) next = Math.min(next, live ? wake[axis] : wake[axis] + FADE);
      }
      if (!alive) awake.delete(el);
    }
    window.clearTimeout(timer);
    if (Number.isFinite(next)) timer = window.setTimeout(schedule, Math.max(16, next - now + 16));
    emit({ thumbs, host: modalDialog() });
  };

  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      refresh();
    });
  };

  const wake = (el: Element, axis: Axis) => {
    const entry = awake.get(el) ?? { x: 0, y: 0 };
    entry[axis] = performance.now() + AWAKE;
    awake.set(el, entry);
    schedule();
  };

  const release = () => {
    if (!hold) return;
    wake(hold.el, hold.axis);
    hold = null;
  };

  const onScroll = (event: Event) => {
    const el = scrollerOf(event.target);
    if (!el || isOwn(el)) return;
    const now = { x: el.scrollLeft, y: el.scrollTop };
    const before = last.get(el);
    last.set(el, now);
    // The first time a scroller is seen, it moved if it is away from the top. A move sideways wakes nothing: the fade says it.
    const movedY = before ? now.y !== before.y : now.y > 0;
    const movedX = before ? now.x !== before.x : now.x > 0;
    if ((movedY || !movedX) && scrolls(el, "y")) wake(el, "y");
    // Everything awake moves with the page: a table inside a scrolling page keeps its thumb at its own edge.
    schedule();
  };

  const hover = () => {
    hoverFrame = 0;
    if (!pointer || (hold && hold.by !== "edge")) return;
    const { x, y, target } = pointer;
    if (!(target instanceof Element) || isOwn(target)) return;
    const hit = scrollersAtEdge(target, x, y, EDGE)[0];
    if (!hit) return release();
    if (hold && (hold.el !== hit.el || hold.axis !== hit.axis)) release();
    hold = { ...hit, by: "edge" };
    wake(hit.el, hit.axis);
  };

  const onPointerMove = (event: globalThis.PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointer = { x: event.clientX, y: event.clientY, target: event.target };
    if (!hoverFrame) hoverFrame = requestAnimationFrame(hover);
  };
  const onPointerLeave = () => {
    pointer = null;
    if (hold?.by === "edge") release();
  };

  const start = () => {
    const inert = new MutationObserver(() => {
      if (awake.size) schedule();
    });
    inert.observe(document.body, { subtree: true, attributeFilter: ["inert"] });
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    document.addEventListener("pointermove", onPointerMove, { capture: true, passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    document.documentElement.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("resize", schedule);
    return () => {
      inert.disconnect();
      document.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("pointermove", onPointerMove, { capture: true });
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      document.documentElement.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(hoverFrame);
      window.clearTimeout(timer);
      frame = hoverFrame = 0;
      awake.clear();
      hold = drag = null;
    };
  };

  return {
    start,
    refresh: schedule,
    /** The pointer is on a thumb: it stays while it is there. */
    enter(view: ThumbView) {
      if (drag) return;
      if (hold && (hold.el !== view.el || hold.axis !== view.axis)) release();
      hold = { el: view.el, axis: view.axis, by: "thumb" };
      wake(view.el, view.axis);
    },
    leave() {
      if (!drag) release();
    },
    down(view: ThumbView, event: PointerEvent<HTMLElement>) {
      if (event.button !== 0) return;
      // The page behind a dialog or a menu must not take this press for a click outside.
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      const el = view.el;
      drag = {
        el,
        axis: view.axis,
        start: view.axis === "y" ? event.clientY : event.clientX,
        from: view.axis === "y" ? el.scrollTop : el.scrollLeft,
        ratio: view.ratio,
      };
      hold = { el, axis: view.axis, by: "drag" };
      wake(el, view.axis);
    },
    move(event: PointerEvent<HTMLElement>) {
      if (!drag) return;
      const delta = ((drag.axis === "y" ? event.clientY : event.clientX) - drag.start) * drag.ratio;
      if (drag.axis === "y") drag.el.scrollTop = drag.from + delta;
      else drag.el.scrollLeft = drag.from + delta;
    },
    up(event: PointerEvent<HTMLElement>) {
      if (!drag) return;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      drag = null;
      release();
    },
    /** The wheel over a thumb moves the scroller under it. */
    wheel(view: ThumbView, event: WheelEvent<HTMLElement>) {
      view.el.scrollBy({ left: event.deltaX, top: event.deltaY });
    },
  };
}

export type Scrollbars = ReturnType<typeof createScrollbars>;
