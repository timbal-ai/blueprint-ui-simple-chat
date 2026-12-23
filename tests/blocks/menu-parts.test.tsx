import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { filterBranch, outline, reactionTotal } from "@/house/menu/moving";
import { SideList } from "@/house/menu/side-list";
import { InviteLink } from "@/house/menu/invite-link";
import { SelectionBar } from "@/house/menu/selection-bar";
import { VerticalSteps } from "@/house/menu/vertical-steps";

test("filter keeps matching descendants, their path and original order", () => {
  const items = [{ id: "src", label: "Source", children: [
    { id: "a", label: "Résumé" }, { id: "b", label: "Notes", detail: "Modified" },
  ] }];
  expect(filterBranch(items, " resume ")[0]?.children?.map(x => x.id)).toEqual(["a"]);
  expect(filterBranch(items, "modified")[0]?.children?.map(x => x.id)).toEqual(["b"]);
  expect(filterBranch(items, "source")).toEqual(items);
  expect(filterBranch(items, "missing")).toEqual([]);
  expect(filterBranch(items, "")).toBe(items);
});

test("collapsed headings and depth limits keep the nearest visible ancestor active", () => {
  const rows = [1, 2, 3, 2, 1].map((level, i) => ({ level, label: "Same title", id: String(i) }));
  expect(outline(rows, 3, ["0"], "2")).toEqual({ visible: [rows[0], rows[4]], active: "0" });
  expect(outline(rows, 2, [], "2").active).toBe("1");
  expect(outline(rows, 3, ["1"], "3").active).toBe("3");
  expect(outline([], 1, [], "x")).toEqual({ visible: [], active: "" });
});

test("reaction totals account for an existing vote and never go negative", () => {
  expect(reactionTotal(0, true, false)).toBe(0);
  expect(reactionTotal(8, false, true)).toBe(9);
  expect(reactionTotal(8, true, true)).toBe(8);
  expect(reactionTotal(8, true, false)).toBe(7);
});

test("zero selection leaves no toolbar, and no act runs during render", () => {
  const fail = () => { throw Error("unexpected action"); };
  expect(renderToStaticMarkup(<SelectionBar count={0} total={4} actions={[]} onClear={fail} />)).toBe("");
  expect(renderToStaticMarkup(<SelectionBar count={4} total={4} actions={[]} onClear={fail} onSelectAll={fail} />)).not.toContain("Select all");
  expect(renderToStaticMarkup(<VerticalSteps steps={[{ id: "a", label: "First", content: "Start" },
    { id: "b", label: "Last", content: "Future" }]} onFinish={fail} />)).not.toContain("Future");
});

test("counts cap visually, retaining exact counts for assistive technology", () => {
  const html = renderToStaticMarkup(<SideList label="Queues" active="a" onSelect={() => {}} groups={[
    { label: "Team", items: [{ id: "a", label: "New", count: 111 }, { id: "b", label: "Old", count: 0 }] },
  ]} />);
  expect(html).toContain("99+");
  expect(html).toContain('aria-label="111"');
  expect(html).toContain('aria-label="0"');
});

test("a rejected invite URL cannot be followed or copied", () => {
  const html = renderToStaticMarkup(<InviteLink label="Studio" href="javascript:bad()" role="" expiry="" roles={[]} periods={[]}
    onReset={() => {}} onChange={() => {}} />);
  expect(html).not.toContain("javascript:");
  expect(html).not.toContain("Copy");
});
