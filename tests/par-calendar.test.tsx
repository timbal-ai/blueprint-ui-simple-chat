import { expect, test } from "bun:test";
import { advanceQueue, nextOffer, seatBalance } from "../src/house/planning/capacity";
import { candidates, commonStart, eligibility, hours, staffing, openLanes } from "../src/house/planning/roster";
import { commonWindows, localClock, overlapDay, schedule } from "../src/house/planning/schedule";
import { projectFacts, reschedule } from "../src/house/planning/project-plan";

const date = "2027-02-01",
  tomorrow = "2027-02-02";
const staff = { id: "a", name: "A", target: 16 };
const evening = { date, worker: "a", id: "1", label: "Late", start: 16, end: 24 };
const early = { date: tomorrow, id: "2", label: "Early", start: 7, end: 15 };
test("vacancies share a lane across days but never share a grid cell", () => {
  const { lanes, rows } = openLanes([early, { ...early, id: "3" }, { ...early, id: "4", date }], ["open:0"]);
  expect(rows).toHaveLength(2);
  expect(rows).not.toContain("open:0");
  expect(lanes.get("2")).not.toBe(lanes.get("3"));
  expect(lanes.get("2")).toBe(lanes.get("4"));
});

test("a late close before opening flags both shifts and counts actual rest", () => {
  const shifts = [{ ...early, worker: "a" }, evening];
  expect(hours(shifts)).toBe(16);
  expect(staffing(staff, shifts, 11).gaps[0].rest).toBe(7);
  expect(staffing(staff, shifts, 7).gaps).toHaveLength(0);
});
test("dragging a whole bar preserves its duration and moves its successors without mutating the source", () => {
  const steps = [
    { id: "first", label: "Draft", owner: "A", start: date, end: tomorrow },
    { id: "last", label: "Release", owner: "B", start: "2027-02-03", after: ["first"] },
  ];
  const moved = reschedule(steps, "first", 2, true);
  expect(moved?.map((s) => s.start)).toEqual(["2027-02-03", "2027-02-05"]);
  expect(moved?.[0].end).toBe("2027-02-04");
  expect(steps[0].start).toBe(date);
});
test("exclude leave, double assignments and overnight overlaps; prefer a rested worker", () => {
  const workers = [staff, { ...staff, id: "b", leave: [tomorrow] }, { ...staff, id: "c" }];
  expect(candidates(workers, [evening], early, 11).map((p) => p.person.id)).toEqual(["c", "a"]);
  expect(
    candidates(
      workers,
      [
        { ...evening, end: 32 },
        { ...early, worker: "c" },
      ],
      early,
      11,
    ),
  ).toEqual([]);
});
test("common equipment window touches existing bookings without overlapping", () => {
  const b = { item: "kit", start: 9, end: 12, title: "Shoot", owner: "A" };
  expect(commonStart([b], 8, 14, 2)).toBe(12);
  expect(commonStart([b], 8, 13, 2)).toBeUndefined();
  expect(commonStart([], 8, 13, 0)).toBeUndefined();
});
test("qualification and availability are independent requirements", () => {
  const p = { id: "a", name: "A", subjects: ["Music"], lessons: [{ start: 9, end: 10, label: "Band" }] };
  expect(eligibility(p, "Music", 10, 11).eligible).toBe(true);
  expect(eligibility(p, "Music", 9, 11).eligible).toBe(false);
  expect(eligibility(p, "Math", 10, 11).eligible).toBe(false);
});
test("overlapping meetings and focus blocks form a union", () => {
  expect(
    commonWindows(
      0,
      120,
      [
        { from: 40, to: 70 },
        { from: 20, to: 60 },
        { from: 69, to: 80 },
      ],
      30,
    ),
  ).toEqual([{ from: 80, to: 120 }]);
  expect(commonWindows(10, 30, [], 30)).toEqual([]);
});
test("local meeting rolls over midnight and respects DST", () => {
  const c = localClock("America/Toronto");
  expect(c(Date.parse("2027-02-01T02:00Z")).date).toBe("2027-01-31");
  expect(c(Date.parse("2027-03-14T07:00Z")).time).toBe("03:00");
});
test("a half hour local offset must allow the whole shared hour", () => {
  const h = overlapDay(date, [{ label: "Mumbai", zone: "Asia/Kolkata", from: 540, to: 660 }]);
  expect(h.filter((x) => x.shared).map((x) => x.start.slice(11, 16))).toEqual(["04:00"]);
});
test("a break pushes an interview beyond the available window", () => {
  const s = {
    id: "a",
    zone: "UTC",
    label: "Review",
    duration: 30,
    interviewer: "A",
    busy: [],
    available: { start: date + "T10:00Z", end: date + "T10:30Z" },
  };
  expect(schedule(s.available.start, [s, { ...s, break: true }, s]).map((p) => p.conflict)).toEqual([
    false,
    false,
    true,
  ]);
});
test("dependency slack is consumed before moving launch; cycles are rejected", () => {
  const a = { id: "a", owner: "One", start: date, end: tomorrow, label: "Build", progress: 25 };
  const b = { id: "b", owner: "Two", start: "2027-02-04", after: ["a"], label: "Ship" };
  expect(projectFacts([a, b], tomorrow)[0]).toMatchObject({ slack: 1, expected: 50, late: true });
  expect(reschedule([b, a], "a", 2)?.[0].start).toBe("2027-02-05");
  expect(reschedule([{ ...a, progress: 100 }, b], "a", 1)).toBeNull();
  expect(reschedule([{ ...a, after: ["b"] }, b], "a", 1)).toBeNull();
});
test("a pending offer holds the last place", () => {
  expect(
    nextOffer(2, 1, [
      { id: "1", label: "Ana", state: "pending" },
      { id: "2", label: "Ben", state: "waiting" },
    ]),
  ).toBeUndefined();
});
test("reject out-of-order ticket calls and stale actions", () => {
  const desk = { id: "a", label: "A" };
  expect(advanceQueue([desk], ["1", "2"], { type: "call", ticket: "2", counter: "a" })).toBeNull();
  expect(advanceQueue([desk], [], { type: "done", ticket: "1", counter: "a" })).toBeNull();
});
test("empty and uneven layouts report exact shortages", () => {
  expect(seatBalance({ id: "a", label: "A", rows: [] }, 0).remaining).toBe(0);
  expect(seatBalance({ id: "b", label: "B", rows: [2, 3] }, 7).remaining).toBe(-2);
});
