/**
 * The hint where something runs on sideways. No element draws a horizontal
 * bar (`styles/scrollbars.css`) but a table read `sideways`, which is not faded, and the page itself never moves sideways; a
 * box that is genuinely wider than its frame (a table a person asked to show
 * whole, a timeline of days) still moves by trackpad, shift and the wheel, touch
 * and the keyboard, and fades out on the side that has more
 * (`[data-scroll-fade]` in `styles/scrollbars.css`).
 *
 * One engine for the whole app, started once by the shell's scrollbar layer:
 * it finds every such box itself, vendored ones included, so nothing on a
 * page asks for it. It only writes attributes and custom properties on the
 * box; the fade is a mask, so it takes the colour of whatever is behind and
 * never takes a click.
 */

/** Pixels of travel over which a side's fade comes in: it follows the content, it has no timing of its own. */
const RAMP = 32;
/**
 * A held element wider than this share of the box is a held row (a group's title, as wide as the sheet), not a
 * column to keep clear. On a phone a timeline's first column can take seven tenths of the frame.
 */
const HELD_MAX = 0.85;
/** How often the page is looked over for boxes that started or stopped running on, at most. */
const SCAN_EVERY = 160;

/** The shell's frames between the window and a page's content: none of them ever keeps a sideways offset. */
const FRAMES = '[data-slot="stage"], [data-slot="stage-row"], [data-slot="page-column"], [data-slot="page-sheet"], [data-slot="page"], [data-page-scroll]';
const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/** Writes only what changed: a frame that moves is painted sixty times a second. */
const set = (el: HTMLElement, name: string, value: string) => {
  if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value);
};

const round = (value: number) => Math.round(Math.min(Math.max(value, 0), 1) * 100) / 100;

/** Whether a person can move `el` sideways right now: it is wider inside than out, and its overflow lets them. */
function sideways(el: HTMLElement): boolean {
  if (el.scrollWidth - el.clientWidth <= 1) return false;
  const value = getComputedStyle(el).overflowX;
  return value === "auto" || value === "scroll";
}

/** How wide the columns held at either side are, so the fade starts where the moving content does. */
function heldInsets(el: HTMLElement): { start: number; end: number } | null {
  const box = el.getBoundingClientRect();
  if (box.width < 24 || box.height < 12 || box.bottom < 0 || box.top > window.innerHeight) return null;
  const top = Math.max(box.top, 0);
  const bottom = Math.min(box.bottom, window.innerHeight);
  const probes = [top + 6, (top + bottom) / 2, bottom - 6];
  let start = 0;
  let end = 0;
  for (const side of ["start", "end"] as const) {
    const x = side === "start" ? box.left + el.clientLeft + 1 : box.left + el.clientLeft + el.clientWidth - 1;
    for (const y of probes) {
      for (const hit of document.elementsFromPoint(x, y)) {
        if (!el.contains(hit) || hit === el) continue;
        for (let node: Element | null = hit; node && node !== el; node = node.parentElement) {
          const style = getComputedStyle(node);
          if (style.position !== "sticky" || style[side === "start" ? "left" : "right"] === "auto") continue;
          const rect = node.getBoundingClientRect();
          if (rect.width > el.clientWidth * HELD_MAX) continue;
          if (side === "start") start = Math.max(start, rect.right - box.left - el.clientLeft);
          else end = Math.max(end, box.left + el.clientLeft + el.clientWidth - rect.left);
        }
        break;
      }
    }
  }
  return { start: Math.round(start), end: Math.round(end) };
}

export function startScrollEdges(): () => void {
  const tracked = new Set<HTMLElement>();
  const focusable = new WeakSet<HTMLElement>();
  let timer = 0;
  let last = 0;

  /** The fade on each side follows how far the content is from that end. */
  const paint = (el: HTMLElement) => {
    const range = Math.max(el.scrollWidth - el.clientWidth, 0);
    const at = Math.min(Math.abs(el.scrollLeft), range);
    set(el, "--fade-start", String(round(at / RAMP)));
    set(el, "--fade-end", String(round((range - at) / RAMP)));
  };

  const measure = (el: HTMLElement) => {
    const held = heldInsets(el);
    if (held) {
      set(el, "--fade-inset-start", `${held.start}px`);
      set(el, "--fade-inset-end", `${held.end}px`);
    }
    paint(el);
  };

  const resize = new ResizeObserver((entries) => {
    for (const { target } of entries) if (target instanceof HTMLElement && tracked.has(target)) paint(target);
    schedule();
  });

  const track = (el: HTMLElement) => {
    tracked.add(el);
    el.setAttribute("data-scroll-fade", "");
    resize.observe(el);
    // The keyboard reaches it: a box with nothing to focus inside takes the focus itself, as Chrome does on its own.
    if (!el.hasAttribute("tabindex") && !el.matches(FOCUSABLE) && !el.querySelector(FOCUSABLE)) {
      el.tabIndex = 0;
      focusable.add(el);
    }
    measure(el);
  };

  const untrack = (el: HTMLElement) => {
    tracked.delete(el);
    resize.unobserve(el);
    el.removeAttribute("data-scroll-fade");
    for (const name of ["--fade-start", "--fade-end", "--fade-inset-start", "--fade-inset-end"]) el.style.removeProperty(name);
    if (focusable.has(el)) {
      el.removeAttribute("tabindex");
      focusable.delete(el);
    }
  };

  const scan = () => {
    timer = 0;
    last = performance.now();
    for (const el of tracked) if (!el.isConnected || !sideways(el)) untrack(el);
    // A frame that changes width (the copilot docks, the rail folds) changes what fits in every box inside it.
    for (const frame of document.querySelectorAll(FRAMES)) resize.observe(frame);
    const all = document.body.getElementsByTagName("*");
    for (let index = 0; index < all.length; index += 1) {
      const el = all[index];
      if (!(el instanceof HTMLElement) || tracked.has(el)) continue;
      if (el.scrollWidth - el.clientWidth > 1 && sideways(el) && !el.matches(FRAMES)) track(el);
    }
    for (const el of tracked) measure(el);
  };

  function schedule() {
    if (timer) return;
    timer = window.setTimeout(scan, Math.max(0, SCAN_EVERY - (performance.now() - last)));
  }

  const onScroll = (event: Event) => {
    const target = event.target === document ? document.scrollingElement : event.target;
    if (!(target instanceof HTMLElement)) return;
    // The page never keeps a sideways offset, whoever set it (a focus, a find, a script).
    if (target.scrollLeft !== 0 && (target === document.scrollingElement || target.matches(FRAMES))) {
      target.scrollLeft = 0;
      return;
    }
    if (tracked.has(target)) paint(target);
    else if (target.scrollLeft !== 0) schedule();
  };

  const mutations = new MutationObserver(schedule);
  mutations.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "hidden", "open", "data-state"] });
  resize.observe(document.documentElement);
  document.addEventListener("scroll", onScroll, { capture: true, passive: true });
  window.addEventListener("resize", schedule);
  document.fonts?.addEventListener?.("loadingdone", schedule);
  schedule();

  return () => {
    window.clearTimeout(timer);
    mutations.disconnect();
    resize.disconnect();
    document.removeEventListener("scroll", onScroll, { capture: true });
    window.removeEventListener("resize", schedule);
    document.fonts?.removeEventListener?.("loadingdone", schedule);
    for (const el of [...tracked]) untrack(el);
  };
}
