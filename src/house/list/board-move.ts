import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { num } from "@/house/format";
import { words } from "@/house/locale";
import { moveCard, type BoardPosition, type KanbanCard, type KanbanColumn } from "./board-model";

interface Move extends BoardPosition {
  id: string;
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
  const pendingFocus = useRef<string | null>(null);
  const start = useRef<{ x: number; y: number; pointer: number } | null>(null);
  const dragged = useRef(false);
  const [move, setMove] = useState<Move | null>(null);
  const [message, setMessage] = useState("");

  useLayoutEffect(() => {
    if (pendingFocus.current === null) return;
    const buttons = root.current?.querySelectorAll<HTMLElement>("[data-board-card]");
    Array.from(buttons ?? []).find((el) => el.dataset.boardCard === pendingFocus.current)?.focus();
    pendingFocus.current = null;
  }, [cards, move]);

  function preview(next: Move) {
    if (next.id === move?.id && next.column === move.column && next.index === move.index) return;
    const stage = columns.find((column) => column.id === next.column);
    if (!stage) return;
    setMove(next);
    setMessage(words.boards.position(stage.title, num(next.index + 1)));
  }

  function finish(drop: boolean) {
    start.current = null;
    setMove(null);
    if (!move) return;
    const stage = columns.find((column) => column.id === move.column);
    const card = cards.find((item) => item.id === move.id);
    const next = drop && card && stage && moveCard(cards, card.id, move);
    if (next && card && stage) {
      pendingFocus.current = card.id;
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
    dragged.current = true;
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
    root, instructions, move, message,
    bind: (card: KanbanCard) => ({
      "data-board-card": card.id,
      "aria-describedby": onChange ? instructions : undefined,
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => onKeyDown(event, card),
      onPointerDown: (event: PointerEvent<HTMLElement>) => onPointerDown(event, card),
      onPointerMove: (event: PointerEvent<HTMLElement>) => onPointerMove(event, card.id),
      onPointerUp: (event: PointerEvent<HTMLElement>) => { if (event.pointerId === start.current?.pointer) finish(true); },
      onPointerCancel: (event: PointerEvent<HTMLElement>) => { if (event.pointerId === start.current?.pointer) finish(false); },
      onBlur: () => { if (move?.id === card.id) finish(false); },
    }),
    wasDragged: () => dragged.current,
  };
}
