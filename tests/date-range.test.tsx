import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { monthWeeks, moveDay, shiftMonth } from "@/house/controls/calendar-days";
import { DateRangePicker } from "@/house/controls/date-range-picker";
import { asPeriod, pickDay, sameDays, visibleEnd } from "@/house/controls/date-range";
import { LOCALE } from "@/house/format";
import { dateOf } from "@/house/time/period";

const bounds = { min: "2023-12-30", max: "2025-03-02" };
const initial = { from: "2024-02-27", to: "2024-02-29" };

describe("range draft", () => {
  test("the first pick starts over, the second sorts both endpoints", () => {
    const pending = pickDay(initial, "2024-03-02");
    expect(pending).toEqual({ from: "2024-03-02" });
    expect(pickDay(pending, "2024-02-29")).toEqual({ from: "2024-02-29", to: "2024-03-02" });
    expect(pickDay(pending, pending.from)).toEqual({ from: pending.from, to: pending.from });
    expect(sameDays(pickDay({ from: initial.to }, initial.from), initial)).toBe(true);
  });

  test("the public Date contract keeps local calendar dates across DST", () => {
    const from = "2024-03-30", to = "2024-04-01";
    expect(asPeriod({ from: dateOf(from), to: dateOf(to) })).toEqual({ from, to });
  });

  test("one tab stop, unavailable dates and no empty preset group", () => {
    const html = renderToStaticMarkup(
      <DateRangePicker
        today={dateOf("2024-03-01")}
        min={dateOf(initial.from)}
        max={dateOf(initial.to)}
        value={{ from: dateOf(initial.from), to: dateOf(initial.to) }}
        presets={[]}
        applyLabel="Apply"
        onValueChange={() => { throw Error("no implicit apply"); }}
        onCancel={() => { throw Error("no implicit cancellation"); }}
      />,
    );
    expect(html.match(/role="gridcell"/g)).toHaveLength(29);
    expect(html.match(/tabindex="0"/gi)).toHaveLength(1);
    expect(html.match(/aria-selected="true"/g)).toHaveLength(3);
    expect(html.match(/disabled=""/g)).toHaveLength(26 + 2 + 2);
    expect(html).not.toContain('role="group"');
  });
});

describe("calendar keyboard", () => {
  test("six rows; no duplicate dates from adjacent months", () => {
    const weeks = monthWeeks(initial.to);
    expect(weeks).toHaveLength(6);
    const days = weeks.flat().filter(Boolean);
    expect(days).toHaveLength(29);
    expect(days.at(0)).toBe("2024-02-01");
    expect(days.at(-1)).toBe(initial.to);
  });

  test("Home and End respect the first weekday; arrows stop at available days", () => {
    const sunday = LOCALE === "en-US";
    expect(moveDay(initial.to, "Home", false, bounds)).toBe(sunday ? "2024-02-25" : "2024-02-26");
    expect(moveDay(initial.to, "End", false, bounds)).toBe(sunday ? "2024-03-02" : "2024-03-03");
    expect(moveDay(initial.to, "ArrowRight", false, bounds)).toBe("2024-03-01");
    expect(moveDay("2024-01-03", "ArrowUp", false, bounds)).toBe(bounds.min);
    expect(moveDay("2025-03-01", "ArrowDown", false, bounds)).toBe(bounds.max);
    expect(moveDay(bounds.min, "ArrowLeft", false, bounds)).toBe(bounds.min);
    expect(moveDay(initial.to, "Tab", false, bounds)).toBeNull();
    expect(moveDay(initial.to, "Escape", false, bounds)).toBeNull();
  });

  test("month and year jumps clamp at month end", () => {
    expect(shiftMonth("2023-12-31", 1)).toBe("2024-01-31");
    expect(moveDay("2024-03-31", "PageUp", false, bounds)).toBe(initial.to);
    expect(moveDay(initial.to, "PageDown", true, bounds)).toBe("2025-02-28");
    expect(moveDay(initial.to, "PageUp", true, bounds)).toBe(bounds.min);
  });

  test("only turn a page when the cursor leaves the visible months", () => {
    expect(visibleEnd("2024-03-01", initial.to, true)).toBe("2024-03-01");
    expect(visibleEnd("2024-03-01", initial.to, false)).toBe("2024-02-01");
    expect(visibleEnd("2024-04-01", initial.to, true)).toBe("2024-03-01");
    expect(visibleEnd("2024-01-01", initial.to, true)).toBe("2024-02-01");
  });
});
