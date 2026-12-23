import { expect, test } from "bun:test";

import { dayMonthYear, formatFor } from "@/house/format";
import { words } from "@/house/locale";
import { en } from "@/house/locale/en";
import { es } from "@/house/locale/es";
import { dayOf } from "@/house/record/activity-timeline-model";
import { checklistProgress } from "@/house/record/checklist-model";
import { nextWaiting, queueOrder } from "@/house/record/decision-queue-model";
import { documentOrder } from "@/house/record/document-list-model";
import { payTotals } from "@/house/record/pay-statement-model";
import { coverKey, coverSections, gapOf } from "@/house/time/cover-grid-model";

const today = "2026-12-21";

test("coverage distinguishes absent, short, covered and expiring cells", () => {
  const slot = { row: "night", column: today };
  expect(gapOf({ ...slot, need: 2 }, today, 30)?.kind).toBe("nobody");
  expect(gapOf({ ...slot, need: 2, people: ["A"] }, today, 30)).toMatchObject({ kind: "short", missing: 1 });
  expect(gapOf({ ...slot, need: 2, have: 2 }, today, 30)).toBeNull();
  expect(gapOf({ ...slot, missing: true }, today, 30)?.kind).toBe("missing");
  expect(gapOf({ ...slot, expires: today }, today, 30)).toMatchObject({ kind: "expiring", days: 0 });
  expect(gapOf({ ...slot, expires: "2026-12-20" }, today, 30)?.kind).toBe("expired");
  expect(gapOf({ ...slot, expires: "2027-01-21" }, today, 30)).toBeNull();
});

test("a matrix keeps ungrouped people, drops empty groups and never aliases two keys", () => {
  const rows = [{ id: "a", label: "A", group: "crew" }, { id: "b", label: "B" }];
  const sections = coverSections(rows, [{ id: "empty", label: "Empty" }, { id: "crew", label: "Crew" }]);
  expect(sections.map((section) => section.rows)).toEqual([[rows[1]], [rows[0]]]);
  expect(coverKey("a|b", "c")).not.toBe(coverKey("a", "b|c"));
});

test("requests sort by instant across time zones; decisions skip items already answered", () => {
  const items = [
    { id: "b", who: "B", title: "Leave", since: "2026-12-21T08:00:00Z" },
    { id: "c", who: "C", title: "Leave", since: "2026-12-21T06:30:00Z", decided: "approve" },
    { id: "a", who: "A", title: "Leave", since: "2026-12-21T09:00:00+03:00" },
  ];
  expect(queueOrder(items).waiting.map((item) => item.id)).toEqual(["a", "b"]);
  expect(nextWaiting(items, "a")).toBe("b");
  expect(nextWaiting(items, "b")).toBe("a");
  expect(nextWaiting(items.slice(0, 2), "b")).toBeNull();
});

test("document exceptions lead; a deadline is inclusive and the other rows stay in order", () => {
  const docs = [
    { id: "a", name: "Form" },
    { id: "b", name: "Permit", expires: "2027-12-20" },
    { id: "c", name: "Licence", expires: "2027-01-20" },
    { id: "d", name: "Certificate", expires: "2026-12-20" },
    { id: "e", name: "Contract", expires: today },
  ];
  expect(documentOrder(docs, today, 30).map(({ doc, stand }) => `${doc.id}:${stand}`)).toEqual(["d:expired", "e:soon", "c:soon", "a:none", "b:valid"]);
});

test("activity labels match the configured clock near midnight and disambiguate older years", () => {
  const madrid = formatFor({ words, timeZone: "Europe/Madrid", currency: "EUR" });
  expect(dayOf("2026-12-20T23:30:00Z", today, madrid.today)).toBe(words.time.today);
  expect(dayOf("2026-12-20", today, madrid.today)).toBe(words.activity.yesterday);
  expect(dayOf("2025-12-21", today)).toBe(dayMonthYear("2025-12-21"));
});

test("pay uses whole cents and employer costs do not reduce net pay", () => {
  const line = (amount: number) => ({ id: String(amount), label: "Line", amount });
  expect(payTotals([line(0.1), line(0.2)], [line(0.11)], [line(0.22)])).toEqual({ gross: 0.3, taken: 0.11, net: 0.19, employer: 0.22, cost: 0.52 });
});

test("a checklist hides empty phases but never loses an unrecognised task or counts completed work as late", () => {
  const progress = checklistProgress([
    { id: "a", title: "Badge", phase: "before", due: "2026-12-19", done: true },
    { id: "b", title: "Keys", phase: "before", due: today },
    { id: "c", title: "Induction", phase: "new", due: "2026-12-18" },
  ], [{ id: "before", label: "Before" }, { id: "after", label: "After" }], today);
  expect(progress.all).toEqual({ done: 1, total: 3, late: 1 });
  expect(progress.phases.map((phase) => phase.tasks.map((task) => task.id))).toEqual([["a", "b"], ["c"]]);
});

test("gap and expiry wording in both languages", () => {
  expect(en.cover.short("1")).toBe("1 short");
  expect(es.cover.short("1")).toBe("Falta 1");
  expect(es.cover.short("2")).toBe("Faltan 2");
  expect(es.cover.expiresIn("0", 0)).toBe("Caduca hoy");
  expect(es.documents.expiresIn("1", 1)).toBe("Caduca en 1 día");
  expect(es.checklist.of("1", "1")).toBe("1 de 1 hecha");
});
