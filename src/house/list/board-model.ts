import type { ReactNode } from "react";

import { calendarDay, dayMonth } from "@/house/format";
import type { Tone } from "@/house/state/define";

export interface BoardColumn {
  id: string;
  /** When the visible list is capped, this can be the unfiltered total. */
  count?: number;
  /** Already formatted by the caller, e.g. a money amount or duration. */
  value?: ReactNode;
}

export type KanbanPriority = "urgent" | "high" | "medium" | "low";
export interface KanbanLabel {
  label: string;
  tone?: Tone;
}

export interface KanbanColumn extends BoardColumn {
  title: string;
  icon?: ReactNode;
  status?: "backlog" | "todo" | "in-progress" | "in-review" | "done";
}

export interface KanbanCard {
  id: string;
  /** The record's own page: the card is then a link, and dragging still moves it. */
  href?: string;
  column: string;
  title: string;
  /** A quiet word over the title: its reference, or whose it is. */
  code?: string;
  /** One line of plain words under the title: what it is about. Not a label. */
  detail?: string;
  /** What is out of the ordinary, one if possible: a card with three colours has none. */
  labels?: KanbanLabel[];
  priority?: KanbanPriority;
  assignee?: { name: string };
  due?: string;
  /** Its words already say when and why: the date and the priority then only order the column. */
  quiet?: boolean;
  comments?: number;
  progress?: readonly [number, number];
}

export interface PipelineStage extends BoardColumn {
  label: string;
  tone?: "gray" | Tone;
}

export interface PipelineItem {
  id: string;
  stage: string;
  name: string;
  detail?: string;
  meta?: string;
  status?: KanbanLabel;
}

export function groupBoard<T>(items: readonly T[], key: (item: T) => string) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const id = key(item);
    const group = groups.get(id);
    if (group) group.push(item);
    else groups.set(id, [item]);
  }
  return groups;
}

function dueTime(due?: string) {
  if (!due || !/^\d{4}-\d{2}-\d{2}$/.test(due)) return Infinity;
  const date = calendarDay(due);
  return Number.isFinite(+date) && date.toISOString().startsWith(due) ? +date : Infinity;
}

/** A workshop can supply prose here instead of a calendar date. */
export function boardDue(due: string) {
  return Number.isFinite(dueTime(due)) ? dayMonth(due) : due;
}

const rank = { urgent: 0, high: 1, medium: 2, low: 3 };

export function sortColumn(cards: readonly KanbanCard[], column: string, by: "priority" | "due") {
  const score = (card: KanbanCard) => by === "due" ? dueTime(card.due) : card.priority ? rank[card.priority] : Infinity;
  const sorted = cards.filter((card) => card.column === column).sort((a, b) => score(a) - score(b));
  let index = 0;
  return cards.map((card) => card.column === column ? sorted[index++] : card);
}

export interface BoardPosition {
  column: string;
  /** Index among the destination's cards, excluding the moving one. */
  index: number;
}

export function moveCard(cards: readonly KanbanCard[], id: string, to: BoardPosition) {
  const card = cards.find((row) => row.id === id);
  if (!card) return;
  const rest = cards.filter((row) => row.id !== id);
  const peers = rest.filter((row) => row.column === to.column);
  const index = Math.max(0, Math.min(peers.length, to.index));
  if (card.column === to.column && cards.filter((row) => row.column === to.column).indexOf(card) === index) return;
  const at = peers[index] ? rest.indexOf(peers[index]) : peers.length ? rest.indexOf(peers[peers.length - 1]) + 1 : rest.length;
  rest.splice(at, 0, { ...card, column: to.column });
  return rest;
}
