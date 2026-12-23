import { useLayoutEffect, useRef, type RefObject } from "react";

const locks = new WeakMap<HTMLElement, { count: number; overflow: string }>();

/** A sheet can launch a confirmation. Restore the original inline style only
 * when the last surface leaves, even if its parent disappeared first. */
export function lockScroll(root: HTMLElement) {
  const lock = locks.get(root) ?? { count: 0, overflow: root.style.overflow };
  locks.set(root, lock);
  lock.count++;
  root.style.overflow = "hidden";
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--lock.count) return;
    root.style.overflow = lock.overflow;
    locks.delete(root);
  };
}

const layers: HTMLElement[] = [];
const candidates = "a[href], button, input, select, textarea, summary, [tabindex], [contenteditable=true]";

/** Keep the browser's tab order between stops; only wrap at a boundary.
 * Recheck on each Tab: form actions can become disabled while pending. */
function wrapTab(panel: HTMLElement, event: KeyboardEvent) {
  const stops = Array.from(panel.querySelectorAll<HTMLElement>(candidates)).filter(
    (node) => node.tabIndex >= 0 && !node.matches(":disabled") && !node.closest("[inert]") && node.getClientRects().length && getComputedStyle(node).visibility === "visible",
  );
  const active = panel.ownerDocument.activeElement;
  const edge = event.shiftKey ? stops[0] : stops.at(-1);
  if (active && panel.contains(active) && active !== panel && active !== edge && stops.length) return;
  event.preventDefault();
  const next = event.shiftKey ? stops.at(-1) : stops[0];
  (next ?? panel).focus();
}

/** The native dialog supplies background inertness and its own cancel event.
 * An in-place sheet uses the same focus and scroll lifetime without moving
 * out of its containing frame. */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, onEscape?: () => void) {
  const escape = useRef(onEscape);
  useLayoutEffect(() => {
    escape.current = onEscape;
  }, [onEscape]);

  useLayoutEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const doc = panel.ownerDocument;
    const opener = doc.activeElement;
    const unlock = lockScroll(doc.documentElement);
    const dialog = panel.closest<HTMLDialogElement>("dialog:not([open])");
    const handleKey = (event: KeyboardEvent) => {
      if (layers.at(-1) !== panel || event.defaultPrevented || event.isComposing) return;
      if (event.key === "Tab") wrapTab(panel, event);
      if (event.key === "Escape" && escape.current) {
        event.preventDefault();
        escape.current();
      }
    };
    layers.push(panel);
    dialog?.showModal();
    panel.focus({ preventScroll: !dialog });
    doc.addEventListener("keydown", handleKey);
    return () => {
      doc.removeEventListener("keydown", handleKey);
      layers.splice(layers.indexOf(panel), 1);
      unlock();
      dialog?.close();
      if (opener instanceof HTMLElement && opener.isConnected && (!layers.length || layers.at(-1)?.contains(opener))) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [ref]);
}
