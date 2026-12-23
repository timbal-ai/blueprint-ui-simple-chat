import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { dayMonth } from "@/house/format";
import { boardDue, moveCard, sortColumn } from "@/house/list/board-model";
import { KanbanBoard, type KanbanCard, type KanbanColumn, type KanbanLabel, type KanbanPriority } from "@/house/list/kanban-board";
import { PipelineBoard, type PipelineStage } from "@/house/list/pipeline-board";
import { words } from "@/house/locale";

const cards: KanbanCard[] = [
  { column: "a", id: "1", title: "One", due: "2026-12-24", priority: "low" },
  { column: "b", id: "2", title: "Two" },
  { column: "a", id: "3", title: "Three", due: "Waiting", priority: "urgent" },
  { column: "a", id: "4", title: "Four", due: "2026-12-22", priority: "medium" },
];
const ids = (rows?: KanbanCard[]) => rows?.map((row) => row.id);

describe("KanbanBoard", () => {
  test("moves by position in the destination, including empty columns, without mutating input", () => {
    const moved = moveCard(cards, "2", { column: "a", index: 2 });
    expect(ids(moved)).toEqual(["1", "3", "2", "4"]);
    expect(moved?.[2].column).toBe("a");
    expect(moveCard(cards, "2", { column: "empty", index: 0 })?.at(-1)?.column).toBe("empty");
    expect(ids(cards)).toEqual(["1", "2", "3", "4"]);
    expect(cards[1].column).toBe("b");
  });

  test("reorders within a column and skips missing or unchanged drops", () => {
    expect(ids(moveCard(cards, "4", { column: "a", index: 0 }))).toEqual(["4", "1", "2", "3"]);
    expect(moveCard(cards, "3", { column: "a", index: 1 })).toBeUndefined();
    expect(moveCard(cards, "gone", { column: "a", index: 1 })).toBeUndefined();
  });

  test("sorts only a column's slots and keeps non-dates last", () => {
    expect(ids(sortColumn(cards, "a", "priority"))).toEqual(["3", "2", "4", "1"]);
    expect(ids(sortColumn(cards, "a", "due"))).toEqual(["4", "2", "1", "3"]);
    expect(boardDue("2026-12-23")).toBe(dayMonth("2026-12-23"));
    expect(boardDue("2026-02-30")).toBe("2026-02-30");
    expect(boardDue("sale mañana")).toBe("sale mañana");
  });

  test("supports controlled selection, workshop labels and capped totals independently of moving", () => {
    const columns: (KanbanColumn & { hint: string })[] = [
      { id: "a", title: "Esperando recambio", status: "in-review", hint: "En curso", count: 37, value: "2.540 €" },
    ];
    const labels: KanbanLabel[] = [{ label: "Inspección", tone: "warning" }];
    const priority: KanbanPriority = "urgent";
    const card = { ...cards[0], priority, labels, due: "4 d abierta", code: "BCN", assignee: { name: "Ana" } };
    const html = render(<KanbanBoard aria-label="Taller" columns={columns} cards={[card]} fill canAdd={false}
      selectedId={card.id} onSelectedChange={() => {}} columnWidth={220} />);
    for (const text of ["Esperando recambio", "37", "2.540 €", "Inspección", "4 d abierta", "BCN", words.boards.priority.urgent, 'aria-pressed="true"']) {
      expect(html).toContain(text);
    }
    expect(html).not.toContain("truncate");
    expect(html).not.toContain('aria-haspopup="menu"');
    expect(html).not.toContain(words.boards.instructions);
  });

  test("exposes keyboard instructions for movable cards even without sorting", () => {
    const html = render(<KanbanBoard columns={[{ id: "a", title: "Design" }]} cards={cards} onCardsChange={() => {}} canSort={false} />);
    expect(html).toContain(words.boards.instructions);
    expect(html).not.toContain('aria-haspopup="menu"');
    expect(html).not.toContain("Two");
  });
});

describe("PipelineBoard", () => {
  const stages: PipelineStage[] = [
    { id: "a", label: "Offer", tone: "gray" },
    { id: "b", label: "On hold", count: 0, value: "0 €" },
  ];
  const items = [{ id: "p", stage: "a", name: "Tara", detail: "Driver", meta: "Monday" }];
  test("counts by stage, names empty stages and keeps record links native", () => {
    const html = render(<PipelineBoard label="Candidates" unit={["joiner", "joiners"]} emptyText="Nobody in {stage}"
      stages={stages} items={items} itemHref={({ id }) => `/people/${id}`} onNavigate={() => {}} />);
    for (const text of ['href="/people/p"', "Tara", "Driver", "Monday", "Nobody in On hold", "0 €", " joiner<", " joiners<"]) {
      expect(html).toContain(text);
    }
  });

  test("does not turn an unsafe address into a link", () => {
    const html = render(<PipelineBoard stages={stages} items={items} itemHref={() => "javascript:void(0)"} />);
    expect(html).not.toContain("href=");
    expect(html).toContain("Tara");
  });
});
