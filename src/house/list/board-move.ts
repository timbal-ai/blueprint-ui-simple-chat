import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { num } from "@/house/format";
import { words } from "@/house/locale";
import { moveCard, type BoardPosition, type KanbanCard, type KanbanColumn } from "./board-model";

interface Move extends BoardPosition {
  id: string;
}

const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The card under the pointer: a copy lifted off the board, so nothing it passes over cuts it. It is
 * moved by hand, not by React: it has to keep up with the pointer.
 */
function lift(card: HTMLElement, from: { x: number; y: number }) {
  const box = card.getBoundingClientRect();
  const ghost = card.cloneNode(true) as HTMLElement;
  for (const name of ["id", "href", "data-board-card", "data-moving", "aria-describedby"]) ghost.removeAttribute(name);
  ghost.classList.add("kanban-ghost");
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  Object.assign(ghost.style, { width: `${box.width}px`, height: `${box.height}px`, left: `${box.left}px`, top: `${box.top}px` });
  (card.closest("dialog") ?? document.body).append(ghost);
  let at = "translate(0, 0)";
  return {
    height: box.height,
    follow(x: number, y: number) {
      at = `translate(${x - from.x}px, ${y - from.y}px) rotate(1.5deg)`;
      ghost.style.transform = at;
    },
    /** Into its slot, or back where it came from; then the real card shows. */
    land(target: DOMRect | undefined, done: () => void) {
      const end = () => { ghost.remove(); done(); };
      if (!target || still()) return end();
      const flight = ghost.animate([{ transform: at }, { transform: `translate(${target.left - box.left}px, ${target.top - box.top}px)` }], { duration: 180, easing: EASE, fill: "forwards" });
      flight.onfinish = end;
      flight.oncancel = end;
    },
    remove: () => ghost.remove(),
  };
}

/** Pointer and keyboard share one preview. The consumer only sees the final drop. */
export function useBoardMove(
  columns: readonly KanbanColumn[],
  cards: readonly KanbanCard[],
  groups: Map<string, KanbanCard[]>,
  onChange?: (cards: KanbanCard[], movedId: string) => void,
) {
  const instructions = useId();
  const root = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<{ id: string; column: string; until: number } | null>(null);
  const start = useRef<{ x: number; y: number; pointer: number } | null>(null);
  const dragged = useRef(false);
  const ghost = useRef<ReturnType<typeof lift> | null>(null);
  const places = useRef(new Map<string, { lane: Element | null; top: number }>());
  const [move, setMove] = useState<Move | null>(null);
  /** The card in the air, even while the pointer is off the board; then the one still landing. */
  const [lifted, setLifted] = useState<{ id: string; height: number } | null>(null);
  const [landing, setLanding] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useLayoutEffect(() => {
    const wanted = pendingFocus.current;
    if (!wanted) return;
    const card = root.current?.querySelector<HTMLElement>(`[data-board-card="${CSS.escape(wanted.id)}"]`);
    card?.focus({ preventScroll: true });
    // A save that takes a moment moves the card later: the focus goes with it then.
    if (Date.now() > wanted.until || card?.closest<HTMLElement>("[data-board-column]")?.dataset.boardColumn === wanted.column) pendingFocus.current = null;
  }, [cards, move]);

  useEffect(() => () => ghost.current?.remove(), []);

  // Cards make room instead of jumping: each one slides from where it was in its column.
  useLayoutEffect(() => {
    const before = places.current;
    const now = new Map<string, { lane: Element | null; top: number }>();
    for (const el of root.current?.querySelectorAll<HTMLElement>("[data-board-card]") ?? []) {
      const id = el.dataset.boardCard!;
      const place = { lane: el.closest("[data-board-column]"), top: el.offsetTop };
      const last = before.get(id);
      now.set(id, place);
      if ((lifted || landing) && last && id !== move?.id && id !== landing && last.lane === place.lane && last.top !== place.top && !still()) {
        el.animate([{ transform: `translateY(${last.top - place.top}px)` }, { transform: "none" }], { duration: 180, easing: EASE });
      }
    }
    places.current = now;
  }, [cards, move, lifted, landing]);

  function preview(next: Move) {
    if (next.id === move?.id && next.column === move.column && next.index === move.index) return;
    const stage = columns.find((column) => column.id === next.column);
    if (!stage) return;
    setMove(next);
    setMessage(words.boards.position(stage.title, num(next.index + 1)));
  }

  function finish(drop: boolean) {
    const flying = ghost.current;
    const id = lifted?.id;
    start.current = null;
    ghost.current = null;
    if (flying && id) {
      const slot = drop && move ? root.current?.querySelector("[data-board-slot]") : root.current?.querySelector(`[data-board-card="${CSS.escape(id)}"]`);
      setLanding(id);
      flying.land(slot?.getBoundingClientRect(), () => setLanding(null));
    }
    setLifted(null);
    setMove(null);
    if (!move) return;
    const stage = columns.find((column) => column.id === move.column);
    const card = cards.find((item) => item.id === move.id);
    const next = drop && card && stage && moveCard(cards, card.id, move);
    if (next && card && stage) {
      pendingFocus.current = { id: card.id, column: move.column, until: Date.now() + 4000 };
      onChange?.(next, card.id);
      setMessage(words.boards.moved(card.title, stage.title));
    } else setMessage(words.boards.cancelled);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>, card: KanbanCard) {
    if (!onChange || (move && card.id !== move.id)) return;
    if (event.key === " " || (move && event.key === "Enter")) {
      event.preventDefault();
      if (event.repeat) return;
      if (move) finish(true);
      else preview({ id: card.id, column: card.column, index: groups.get(card.column)!.indexOf(card) });
      return;
    }
    if (!move) return;
    if (event.key === "Escape") {
      event.preventDefault();
      finish(false);
      return;
    }
    const dx = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
    const dy = Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");
    if (!dx && !dy) return;
    event.preventDefault();
    const at = columns.findIndex((column) => column.id === move.column) + dx;
    const column = columns[at]?.id;
    if (column === undefined) return;
    const length = (groups.get(column)?.length ?? 0) - Number(column === card.column);
    preview({ ...move, column, index: Math.max(0, Math.min(length, move.index + dy)) });
    root.current?.children[at]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function onPointerDown(event: PointerEvent<HTMLElement>, card: KanbanCard) {
    if (!event.isPrimary || event.button !== 0) return;
    dragged.current = false;
    if (!onChange || (card.href && event.pointerType === "touch")) return;
    start.current = { x: event.clientX, y: event.clientY, pointer: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>, id: string) {
    const from = start.current;
    if (!from || event.pointerId !== from.pointer || !root.current) return;
    const { clientX: x, clientY: y } = event;
    if (!dragged.current && Math.hypot(x - from.x, y - from.y) < 5) return;
    if (!dragged.current) {
      ghost.current = lift(event.currentTarget, from);
      setLifted({ id, height: ghost.current.height });
    }
    dragged.current = true;
    ghost.current?.follow(x, y);
    const bounds = root.current.getBoundingClientRect();
    if (x < bounds.left || x > bounds.right || y < bounds.top || y > bounds.bottom) {
      setMove(null);
      return;
    }
    if (x < bounds.left + 20) root.current.scrollLeft -= 16;
    if (x > bounds.right - 20) root.current.scrollLeft += 16;
    const lane = Array.from(root.current.children).find((el) => {
      const rect = el.getBoundingClientRect();
      return x >= rect.left && x <= rect.right;
    });
    if (!(lane instanceof HTMLElement) || lane.dataset.boardColumn === undefined) {
      setMove(null);
      return;
    }
    const peers = Array.from(lane.querySelectorAll<HTMLElement>("[data-board-card]")).filter((el) => el.dataset.boardCard !== id);
    const index = peers.filter((el) => {
      const rect = el.getBoundingClientRect();
      return y > rect.top + rect.height / 2;
    }).length;
    preview({ id, column: lane.dataset.boardColumn, index });
  }

  return {
    root, instructions, move, message, lifted, landing,
    bind: (card: KanbanCard) => ({
      "data-board-card": card.id,
      "aria-describedby": onChange ? instructions : undefined,
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => onKeyDown(event, card),
      onPointerDown: (event: PointerEvent<HTMLElement>) => onPointerDown(event, card),
      onPointerMove: (event: PointerEvent<HTMLElement>) => onPointerMove(event, card.id),
      onPointerUp: (event: PointerEvent<HTMLElement>) => { if (event.pointerId === start.current?.pointer) finish(true); },
      onPointerCancel: (event: PointerEvent<HTMLElement>) => { if (event.pointerId === start.current?.pointer) finish(false); },
      onBlur: () => { if (move?.id === card.id && !ghost.current) finish(false); },
    }),
    wasDragged: () => dragged.current,
  };
}
