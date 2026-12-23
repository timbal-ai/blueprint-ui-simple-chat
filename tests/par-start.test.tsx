import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { words } from "@/house/locale";
import { recipients } from "@/house/access/model";
import { documentMatches, projectCsv, type SearchDocument } from "@/house/access/recovery-model";
import { moveColumn, subscriptionTotals, type Subscription } from "@/house/list/portfolio";
import { adjustPeriods, sum } from "@/house/planning/sheet-model";
import { ConnectTools } from "@/house/access/connect-tools";
import { InviteTeam } from "@/house/access/invite-team";

describe("start and recovery", () => {
  test("do not double count an address or accept a partial list", () => {
    expect(recipients("A@company.test, a@company.test\nb@company.test")).toEqual(["a@company.test", "b@company.test"]);
    expect(recipients("a@company.test, broken")).toBeNull();
  });
  test("a paid seat beyond capacity blocks sending", () => {
    const markup = renderToStaticMarkup(
      <InviteTeam
        team="Press"
        description=""
        link=""
        members={[]}
        pending={[]}
        capacity={0}
        initial={["a@test.example"]}
        roles={[{ label: "Staff", value: "staff" }]}
        onRole={() => {}}
        onWithdraw={() => {}}
        onSend={() => {}}
      />,
    );
    expect(markup).toContain(words.work.access.start.limit);
    expect(markup).toContain("disabled");
  });
  test("an empty integration catalogue is safe", () => {
    expect(renderToStaticMarkup(<ConnectTools tools={[]} onConnect={() => () => {}} onFinish={() => {}} />)).toContain(
      words.work.access.common.empty,
    );
  });
  test("quoted commas, Spanish headings and missing required titles", () => {
    expect(projectCsv('Responsable,Título,Fecha\nA,"Lift, move",2026-12-12')).toEqual([
      { title: "Lift, move", owner: "A", due: "2026-12-12" },
    ]);
    expect(projectCsv("name,state\nA,X")).toEqual([]);
    expect(projectCsv("title,owner\n,A")).toEqual([]);
  });
  test("filter stages count only permitted documents, including a boundary date", () => {
    const make = (id: string, date: string, archived = false): SearchDocument => ({
      id,
      owner: "Lucía",
      kind: "note",
      title: "Roadmap",
      body: "",
      date,
      archived,
    });
    const docs = [
      make("a", "2026-12-01"),
      make("b", "2026-11-30"),
      make("c", "2026-12-02", true),
      { ...make("d", "2026-12-01"), title: "Staff" },
    ];
    const result = documentMatches(docs, "lucia roadmap", "note", false, "2026-12-01");
    expect(result.text).toHaveLength(3);
    expect(result.visible).toHaveLength(2);
    expect(result.results.map((d) => d.id)).toEqual(["a"]);
    expect(result.related.map((d) => d.id)).toEqual(["d"]);
    expect(documentMatches(docs, "", "", true, "").results).toHaveLength(4);
  });
});
describe("portfolio and editing", () => {
  test("keep identity fixed; ignore unknown drag sources and targets", () => {
    const order = ["name", "date", "owner", "cost"];
    expect(moveColumn(order, "date", "cost")).toEqual(["name", "owner", "cost", "date"]);
    expect(moveColumn(order, "name", "cost")).toBe(order);
    expect(moveColumn(order, "owner", "name")).toBe(order);
    expect(moveColumn(order, "outside", "cost")).toBe(order);
  });
  test("revenue and arrears are minor units, not counts", () => {
    const row: Subscription = {
      id: "a",
      name: "A",
      owner: "B",
      status: "ok",
      seats: 4,
      used: 3,
      monthly: 101,
      arrears: 0,
      plan: "team",
      lastVisit: "2026-11-01",
    };
    expect(subscriptionTotals([]).monthly).toBe(0);
    expect(subscriptionTotals([row, { ...row, id: "c", arrears: 39 }])).toEqual({
      used: 6,
      seats: 8,
      monthly: 202,
      arrears: 39,
      late: 1,
    });
  });
  test("even allocation preserves pennies, including credits", () => {
    expect(adjustPeriods([1, 0, 0], "spread")).toEqual([0.34, 0.33, 0.33]);
    expect(sum(adjustPeriods([-1, 0, 0], "spread"))).toBe(-1);
    expect(adjustPeriods([1, 2, 3], "copy")).toEqual([1, 1, 1]);
    expect(adjustPeriods([20, 0], "up")).toEqual([21, 0]);
    expect(adjustPeriods([20, 0], "down")).toEqual([19, 0]);
  });
});
