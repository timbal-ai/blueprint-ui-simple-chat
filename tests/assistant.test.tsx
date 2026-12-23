import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { toggle } from "@/house/assistant/actions";
import { ChatAnswerSources } from "@/house/assistant/chat-answer-sources";
import { byDay, canRun, creditsLeft, move, position } from "@/house/assistant/model";
import { SupportInbox } from "@/house/assistant/support-inbox";

test("notifications sort newest first, preserving ties and grouping by the display clock", () => {
  const notice = { text: "test", read: false, kind: "news", at: "2026-06-04T12:00Z" };
  const groups = byDay([{ ...notice, id: "a", at: "2026-06-02T12:00Z" }, { ...notice, id: "b" }, { ...notice, id: "c" }]);
  expect(groups.map(([, rows]) => rows.map(({ id }) => id))).toEqual([["b", "c"], ["a"]]);
  expect(byDay([])).toEqual([]);
});

test("a workflow cannot submit an empty, duplicated or unauthorized step", () => {
  const step = { label: "Read", id: "read", tools: ["a"], options: [{ id: "a", label: "A" }] };
  expect(canRun([])).toBe(false);
  expect(canRun([step, step])).toBe(false);
  expect(canRun([step])).toBe(true);
  expect(canRun([{ ...step, tools: toggle(step.tools, "x") }])).toBe(false);
  expect(toggle(step.tools, "a")).toEqual([]);
});

test("reorder never drops a step at the boundaries", () => {
  const rows = ["a", "b", "c"];
  expect(move(rows, 0, 2)).toEqual(["b", "c", "a"]);
  expect(move(rows, 2, 0)).toEqual(["c", "a", "b"]);
  expect(move(rows, -1, 0)).toBe(rows);
  expect(move(rows, 0, 3)).toBe(rows);
  expect(move([], 0, 0)).toEqual([]);
});

test("zero, exhausted and over-limit balances; cursor stays on screen", () => {
  expect(creditsLeft(0, 0)).toBe(0);
  expect(creditsLeft(50, 50)).toBe(0);
  expect(creditsLeft(50, 70)).toBe(0);
  expect(creditsLeft(50, 10)).toBe(40);
  expect([-1, NaN, 20, 101].map(position)).toEqual([0, 0, 20, 100]);
});

test("citations resolve by source id, never evaluate markup or trust links", () => {
  const html = renderToStaticMarkup(<ChatAnswerSources label="Report"
    paragraphs={[{ text: "<script>bad()</script>", citations: ["b", "b", "missing"] }]}
    sources={[{ id: "a", label: "A", href: "javascript:bad()" }, { id: "b", label: "B", href: "https://example.org" }]} />);
  expect(html.match(/\[2\]/g)).toHaveLength(1);
  expect(html).not.toContain("<script>");
  expect(html).not.toContain("javascript:");
  expect(html).toContain("noopener noreferrer");
});

test("a queue with empty groups offers no send action", () => {
  const html = renderToStaticMarkup(<SupportInbox label="Mail" groups={[{ label: "Missing", messages: [] }]} onSend={() => {}} />);
  expect(html).not.toContain("Missing");
  expect(html).not.toContain("<button");
});
