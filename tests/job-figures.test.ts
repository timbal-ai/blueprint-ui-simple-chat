import { describe, expect, test } from "bun:test";

import { JOB_FIGURE_BOUNDS, jobFiguresFor, jobTotal } from "@/gallery/screens/jobs-data";
import { addDays } from "@/house/format";

const last = JOB_FIGURE_BOUNDS.max;

describe("the jobs figures the period lead reads", () => {
  test("every figure is a total of the period's days", () => {
    const week = jobFiguresFor({ from: addDays(last, -6), to: last });
    const month = jobFiguresFor({ from: addDays(last, -29), to: last });
    expect(week.days).toHaveLength(7);
    expect(month.days).toHaveLength(30);
    for (const measure of ["visits", "done", "late"] as const) {
      expect(week[measure]).toEqual(month[measure].slice(-7));
      expect(jobTotal(month, measure)).toBeGreaterThanOrEqual(jobTotal(week, measure));
    }
    expect(jobTotal(month, "visits")).toBeGreaterThan(jobTotal(week, "visits"));
  });

  test("the comparison is the same span just before, and none past the data's first day", () => {
    const week = jobFiguresFor({ from: addDays(last, -6), to: last });
    expect(week.before?.days).toEqual(Array.from({ length: 7 }, (_, index) => addDays(last, index - 13)));
    expect(jobFiguresFor({ from: JOB_FIGURE_BOUNDS.min, to: addDays(JOB_FIGURE_BOUNDS.min, 6) }).before).toBeNull();
  });
});
