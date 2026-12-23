import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { applyIssueEdit, cycleProgress, issueGroups, type Issue, type IssueState } from "../src/house/record/issue-model";
import { mentionAt, splitMentions, toggleReaction } from "../src/house/record/discussion-model";
import { PropertiesPanel } from "../src/house/record/properties-panel";
import { GroupedList } from "../src/house/list/grouped-list";

const states: IssueState[] = [
  { id: "open", stage: "active", label: "Open" },
  { id: "done", stage: "done", label: "Done" },
  { id: "cancel", stage: "cancelled", label: "Cancelled" },
];
const issue: Issue = {
  id: "a", title: "A", description: "", team: "North", owner: "Eli", priority: "low", labels: [],
  state: "open", points: 3, due: null, author: "Dana", opened: "2026-12-01", comments: [],
};

test("cycle changes reflect reassignment, estimates, completion and cancellation", () => {
  const other = { ...issue, id: "b", team: "South", owner: null, points: 2 };
  const moved = applyIssueEdit(issue, { type: "fields", values: { state: "done", points: 8 } });
  const rows = [moved, other];
  expect(cycleProgress(rows, states)).toMatchObject({ done: 8, total: 10, fraction: 0.8 });
  expect(cycleProgress([{ ...other, state: "cancel" }], states)).toMatchObject({ total: 0, fraction: 0 });
  expect(issueGroups(rows, states, "all", "South", "Eli", []).rows).toEqual([other, moved]);
  expect(issueGroups(rows, states, "mine", "South", "Eli", []).rows).toEqual([moved]);
  expect(issueGroups(rows, states, "team", "South", "Eli", ["done"]).rows).toEqual([]);
  expect(issueGroups(rows, states, "team", "South", "Eli", ["done", "open"]).rows).toEqual([other]);
  expect(issue.state).toBe("open");
});

test("mentions distinguish names with common prefixes from email addresses", () => {
  expect(mentionAt("hello @a!", 8)).toEqual({ start: 6, query: "a" });
  expect(mentionAt("test@x", 6)).toBeNull();
  const parts = splitMentions("@Ada Green, ask @Ada. test@Ada @Adam", ["Ada", "Ada Green"]);
  expect(parts.filter(p => p.mention).map(p => p.value)).toEqual(["@Ada Green", "@Ada"]);
});

test("reactions remove the viewer's last vote and preserve other votes", () => {
  expect(toggleReaction(toggleReaction([], "👍"), "👍")).toEqual([]);
  const before = [{ emoji: "👀", count: 3 }];
  expect(toggleReaction(before, "👀")).toEqual([{ emoji: "👀", count: 4, mine: true }]);
  expect(before[0].count).toBe(3);
});

test("reply undo only withdraws its own comment after other changes", () => {
  const comment = { id: "one", author: "Eli", text: "Hi", time: "10:01" };
  const first = applyIssueEdit(issue, { type: "reply", comment });
  const second = applyIssueEdit(first, { type: "reply", comment: { ...comment, id: "two" } });
  const reacted = applyIssueEdit(second, { type: "react", id: "two", emoji: "👍" });
  const result = applyIssueEdit(reacted, { type: "withdraw", id: "one" });
  expect(result.comments).toMatchObject([{ id: "two", reactions: [{ count: 1, mine: true }] }]);
});

test("read-only properties have no triggers", () => {
  const html = renderToStaticMarkup(<PropertiesPanel fields={[
    { id: "owner", label: "Owner", kind: "person", value: "e", options: [{ id: "e", label: "Eli" }] },
    { id: "due", label: "Due", kind: "date", value: null },
  ]} />);
  expect(html).toContain("Eli");
  expect(html).not.toContain("<button");
});

test("folded groups keep a single tab stop and suppress hidden items", () => {
  const html = renderToStaticMarkup(<GroupedList selected="a" folded={["open"]} onSelect={() => {}} groups={[
    { id: "open", label: "Open", rows: [{ id: "a", title: "Hidden row" }] },
    { id: "done", label: "Done", rows: [] },
  ]} />);
  expect(html.match(/tabindex="0"/gi)).toHaveLength(1);
  expect(html).not.toContain("Hidden row");
  expect(html).not.toContain("Done");
});
