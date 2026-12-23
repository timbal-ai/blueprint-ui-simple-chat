import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ComparisonTable } from "@/house/list/comparison-table";
import { ExpandableTable } from "@/house/list/expandable-table";
import { branches, reportingLine } from "@/house/list/reporting-line";
import { swipeDistance, swipeSide } from "@/house/list/swipe-distance";
import { moveBoundary, paneLayout } from "@/house/layout/pane-sizes";
import { MonthCalendar } from "@/house/time/month-calendar";
import { connection, tripTimes, type TripLeg } from "@/house/time/trip-times";

const leg: TripLeg = {
  id: "a",
  kind: "flight",
  status: "confirmed",
  label: "A",
  from: { place: "LA", at: "2026-12-10T23:00:00-08:00", zone: "America/Los_Angeles" },
  to: { place: "NY", at: "2026-12-11T07:00:00-05:00", zone: "America/New_York" },
};
const onward: TripLeg = { ...leg, from: { ...leg.to, at: "2026-12-11T13:10Z" }, to: { ...leg.to, at: "2026-12-11T16:00Z" } };

test("local day changes independently of elapsed time", () => {
  expect(tripTimes(leg)).toMatchObject({ days: 1, duration: 300 });
  expect(tripTimes({ ...leg, from: { ...leg.from, zone: "wrong" } })).toBeNull();
  expect(tripTimes({ ...leg, to: leg.from })).toBeNull();
  expect(tripTimes({ ...leg, from: { ...leg.from, at: "2026-12-10T23:00" } })).toBeNull();
});
test("connections compare instants and reject impossible transfers", () => {
  expect(connection(leg, onward)).toBe(70);
  expect(connection(leg, { ...onward, from: leg.to })).toBe("conflict");
  expect(connection(leg, { ...onward, from: { ...onward.from, place: "NJ" } })).toBe("mismatch");
  expect(connection(leg, { ...onward, kind: "hotel" })).toBeNull();
  expect(connection({ ...leg, status: "cancelled" }, onward)).toBeNull();
});
test("a drag only exchanges space between adjacent panes", () => {
  expect(moveBoundary([25, 30, 45], [20, 20, 20], 1, 200)).toEqual([25, 55, 20]);
  expect(moveBoundary([25, 30, 45], [20, 20, 20], 0, -80)).toEqual([20, 35, 45]);
  for (const sizes of [
    [0, 100],
    [40, 40],
    [NaN, 30],
    [40, 20, 40],
    ["40", 60],
  ])
    expect(paneLayout({ sizes, folded: 0 }, [10, 10])).toBeNull();
  expect(paneLayout({ sizes: [30, 70], folded: 1 }, [10, 10])).toBeNull();
  expect(paneLayout({ sizes: [30, 70], folded: 0 }, [10, 10])?.folded).toBe(0);
});
test("a full swipe returns only a reveal direction; jitter does nothing", () => {
  expect(swipeSide(-999, 200)).toBe("end");
  expect(swipeSide(8, 1)).toBeNull();
  expect(swipeSide(23, 35)).toBe("start");
  expect(swipeSide(23, 300)).toBeNull();
  expect(swipeDistance(300, 0, 100)).toBe(0);
  expect(swipeDistance(-300, 0, 100)).toBe(-124);
});
test("report paths prioritize names, then the first role match", () => {
  const team = [
    {
      id: "a",
      name: "Ann",
      role: "Lead",
      reports: [
        { id: "b", name: "Lea", role: "Editor" },
        { id: "c", name: "Bob", role: "Editor" },
      ],
    },
  ];
  expect(branches(team)).toEqual(["a"]);
  expect(reportingLine(team, " LEA ")).toEqual(["a", "b"]);
  expect(reportingLine(team, "editor")).toEqual(["a", "b"]);
  expect(reportingLine([], "editor")).toEqual([]);
});
test("February has a single keyboard entry and all events in its agenda", () => {
  const date = "2028-02-29";
  const html = renderToStaticMarkup(
    <MonthCalendar label="Work" initialDay={date} events={["first", "second", "third"].map((id) => ({ date, id, title: id }))} />,
  );
  expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
  expect(html.match(/aria-pressed=/g)).toHaveLength(29);
  expect(html).toContain(">third<");
});
test("table details are not mounted while shut; an empty comparison renders no controls", () => {
  const html = renderToStaticMarkup(
    <ExpandableTable
      label="Orders"
      rows={["a"]}
      rowId={(r) => r}
      rowLabel={(r) => r}
      columns={[{ label: "Name", cell: (r) => r }]}
      details={() => "private detail"}
    />,
  );
  expect(html).not.toContain("private detail");
  expect(html).toContain('aria-expanded="false"');
  expect(renderToStaticMarkup(<ComparisonTable label="Fees" plans={[]} groups={[]} />)).not.toContain("<button");
});
