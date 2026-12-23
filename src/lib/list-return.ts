import { useLayoutEffect, type MouseEvent } from "react";
import { useLocation, useNavigate, type Location } from "react-router-dom";

/** What a list keeps for the records it opens, for this page view only: its query, how far it was scrolled, the record last opened. */
interface Left {
  list: string;
  search: string;
  opened: string;
  scroll: { top: number; left: number }[];
}

const COLUMN = '[data-slot="page-column"]';
const SCROLLERS = ["[data-page-scroll]", ".house-table-fill > div:first-child", '[data-slot="side-scroll"]'];
const MAX_SEARCH = 2000;

/** Keep the exact query (including its escaping), never a path, fragment or URL. */
export function cleanSearch(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length > MAX_SEARCH || (value && !value.startsWith("?")) || /[#\r\n\t]/.test(value)) return undefined;
  return value;
}

/** What sits under a list. The one at `/` holds the records of the whole product. */
const under = (list: string, path: string) => path !== list && path.startsWith(list === "/" ? list : `${list}/`) && !path.startsWith("//");

const scrollersNow = () => SCROLLERS.map((selector) => document.querySelector<HTMLElement>(`${COLUMN} ${selector}`));

/** Each history entry has its own origin. No global "last list", stored records or arbitrary return URL. */
export function readOrigin(state: unknown, list: string): Left | undefined {
  const value = (state as { origin?: Partial<Left> } | null)?.origin;
  if (!value || value.list !== list || typeof value.opened !== "string" || !under(list, value.opened)) return;
  const search = cleanSearch(value.search);
  if (search === undefined || !Array.isArray(value.scroll)) return;
  const scroll = value.scroll.slice(0, SCROLLERS.length).map((frame) => ({
    top: Number.isFinite(frame?.top) ? frame.top : 0,
    left: Number.isFinite(frame?.left) ? frame.left : 0,
  }));
  return { list, search, opened: value.opened, scroll };
}

/** A record can sit several segments below its list (/people/profile/:id).
 * Match only ancestors of the router's path and carry one validated origin, never a chain of history entries. */
function parentOrigin(state: unknown, pathname: string): Left | undefined {
  for (let end = pathname.lastIndexOf("/"); end > 0; end = pathname.lastIndexOf("/", end - 1)) {
    const origin = readOrigin(state, pathname.slice(0, end));
    if (origin) return origin;
  }
  return pathname === "/" ? undefined : readOrigin(state, "/");
}

/** Called only by a plain click on a record link. Keep the old entry for browser Back, and the same position on the new entry for its own Back. */
function leaveList(location: Location, opened: string) {
  const origin: Left = {
    list: location.pathname,
    search: location.search,
    opened,
    scroll: scrollersNow().map((element) => ({ top: element?.scrollTop ?? 0, left: element?.scrollLeft ?? 0 })),
  };
  window.history.replaceState({ ...window.history.state, restore: { origin } }, "");
  const parent = parentOrigin(location.state, location.pathname);
  return { origin, parent };
}

/** For the native links of a board or timeline. Let the browser handle modified clicks and new tabs. */
export function useRecordClick() {
  const location = useLocation();
  const navigate = useNavigate();
  return (event: MouseEvent<HTMLElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const to = event.currentTarget.getAttribute("href");
    if (!to || !under(location.pathname, to)) return;
    event.preventDefault();
    navigate(to, { state: leaveList(location, to) });
  };
}

/** Carry a nested editor's position back to the record, and the record's original list on to the next Back. */
export function backState(state: unknown, back: string) {
  const list = back.split(/[?#]/)[0];
  const origin = readOrigin(state, list);
  // An editor opened by a header action carries the list directly, without a row to restore.
  if (!origin) {
    const parent = parentOrigin(state, list);
    return parent ? { origin: parent } : undefined;
  }
  const parent = parentOrigin({ origin: (state as { parent?: unknown }).parent }, list);
  return { origin: parent, restore: { origin } };
}

/** On return, wait for real, visible rows, not the skeleton or a hidden copy of the board. */
export function useListReturn() {
  const { pathname, search, state } = useLocation();
  useLayoutEffect(() => {
    const left = readOrigin(window.history.state?.restore, pathname) ?? readOrigin(state?.restore, pathname) ?? readOrigin(state, pathname);
    if (!left || left.search !== search) return;
    const column = document.querySelector<HTMLElement>(COLUMN);
    // Clearing a filter can recreate the original address. Never take focus back from a live control.
    if (!column || column.querySelector("main :is(input, textarea, [contenteditable]):focus")) return;
    let frame = 0;
    const settle = () => {
      frame = 0;
      const links = [...column.querySelectorAll<HTMLAnchorElement>("a[href]")].filter((link) => under(pathname, link.getAttribute("href") ?? "") && link.getClientRects().length);
      if (!links.length) return;
      cancel();
      scrollersNow().forEach((element, index) => {
        if (element && left.scroll[index]) element.scrollTo(left.scroll[index]);
      });
      // A write can remove a row from a filtered view. In that case stay at the same spot.
      const back = links.find((link) => link.getAttribute("href") === left.opened);
      const visible = back ?? links.find((link) => {
        const { top, bottom } = link.getBoundingClientRect();
        return top >= 0 && bottom <= window.innerHeight;
      });
      visible?.focus({ preventScroll: true });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(settle);
    };
    const observer = new MutationObserver(schedule);
    const controller = new AbortController();
    const cancel = () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      controller.abort();
    };
    for (const event of ["keydown", "pointerdown", "wheel"]) document.addEventListener(event, cancel, { passive: true, signal: controller.signal });
    observer.observe(column, { childList: true, subtree: true });
    schedule();
    return cancel;
  }, [pathname, search, state]);
}

/**
 * On a record's page: the way back to its list (`list`, the list's path) as
 * the list was left, and the history state that carries it on to the next
 * record (`state`, for previous and next) and through a reload. The way back
 * is always the list's own path: only its query comes from memory or the
 * history, and only as a query.
 */
export function useRecordReturn(list: string) {
  const { state } = useLocation();
  const origin = readOrigin(state, list);
  const search = origin?.search ?? "";
  return { back: `${list}${search}`, search, state: origin ? { origin } : undefined };
}

/** The rows either side of the one `is` picks, in the order given: what previous and next open. */
export function neighbours<T>(rows: T[], is: (row: T) => boolean): { previous?: T; next?: T; index: number } {
  const index = rows.findIndex(is);
  return index < 0 ? { index } : { previous: rows[index - 1], next: rows[index + 1], index };
}
