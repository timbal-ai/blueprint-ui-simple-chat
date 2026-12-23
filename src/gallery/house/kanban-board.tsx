import { useState } from "react";
import { addDays, today } from "@/house/format";
import { KanbanBoard, type KanbanCard, type KanbanColumn } from "@/house/list/kanban-board";

const columns: KanbanColumn[] = [
  { id: "in", title: "To start", status: "todo" },
  { id: "bench", title: "On the bench", status: "in-progress" },
  { id: "wait", title: "Waiting", status: "in-review" },
  { id: "out", title: "Ready", status: "done" },
];
const start: KanbanCard[] = [
  { id: "1", column: "in", code: "Oda Lind", title: "Mantel clock, walnut", detail: "Clean and regulate", assignee: { name: "Ivo Snow" }, due: addDays(today(), 3) },
  { id: "2", column: "in", code: "Rae Quinn", title: "Pocket watch", detail: "New mainspring", assignee: { name: "Bea Grey" }, labels: [{ label: "Due today", tone: "warning" }] },
  { id: "3", column: "bench", code: "Teo Valle", title: "Wall clock, oak", detail: "Pendulum and strike", assignee: { name: "Ivo Snow" }, due: addDays(today(), 1) },
  { id: "4", column: "wait", code: "Noa Cano", title: "Travel alarm", detail: "Balance wheel", assignee: { name: "Bea Grey" }, labels: [{ label: "Part missing", tone: "warning" }] },
  { id: "5", column: "out", code: "Sol Neri", title: "Cuckoo clock", detail: "Bellows replaced", assignee: { name: "Ivo Snow" } },
];

export default function KanbanBoardSample() {
  const [cards, set] = useState(start);
  return <KanbanBoard fill columnWidth={210} aria-label="Clock repairs" columns={columns} cards={cards} canSort={false} onCardsChange={set} />;
}
