import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { clampDay, describeDay, moveDay } from "@/house/controls/calendar-days";
import { DatePicker } from "@/house/controls/date-picker";
import { dateBounds, inlinePlace, localDay } from "@/house/controls/single-date";
import { day, dayMonthYear, today } from "@/house/format";
import { words } from "@/house/locale";
import { dateOf } from "@/house/time/period";

describe("single date", () => {
  test("a controlled null stays empty, even with a default date", () => {
    const html = renderToStaticMarkup(
      <DatePicker label="New expiry" value={null} defaultValue={dateOf("2027-01-18")} onValueChange={() => { throw Error("unexpected write"); }} />,
    );
    expect(html).toContain(words.singleDate.placeholder);
    expect(html).toContain('aria-label="New expiry"');
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('type="button"');
    expect(html).not.toContain('role="grid"');
  });

  test("short visible date and full accessible date refer to the same local day", () => {
    const iso = "2027-05-31";
    const html = renderToStaticMarkup(<DatePicker label="Due date" value={dateOf(iso)} />);
    expect(html).toContain(dayMonthYear(iso));
    expect(html).toContain(`aria-label="Due date, ${describeDay(iso)}"`);
    expect(renderToStaticMarkup(<DatePicker defaultValue={dateOf(iso)} />)).toContain(dayMonthYear(iso));
  });

  test("a day of this year needs no year on screen", () => {
    const iso = `${today().slice(0, 4)}-05-31`;
    const html = renderToStaticMarkup(<DatePicker label="Due date" value={dateOf(iso)} />);
    expect(html).toContain(day(iso));
    expect(html).toContain(`aria-label="Due date, ${describeDay(iso)}"`);
  });

  test("invalid dates show a placeholder and impossible ranges disable the field", () => {
    const html = renderToStaticMarkup(
      <DatePicker value={new Date(NaN)} min={dateOf("2027-06-01")} max={dateOf("2027-05-31")} placeholder="Choose" />,
    );
    expect(html).toContain('aria-label="Choose"');
    expect(html).toContain('disabled=""');
    expect(html).not.toContain("Invalid Date");
  });

  test("in a dialog a calendar takes the room of the row, not of a narrow field", () => {
    const body = { left: 464, right: 816 };
    expect(inlinePlace({ left: 464, width: 352 }, body)).toBeUndefined();
    expect(inlinePlace({ left: 464, width: 170 }, body)).toEqual({ width: 304, marginLeft: 0 });
    expect(inlinePlace({ left: 646, width: 170 }, body)).toEqual({ width: 304, marginLeft: -134 });
    // A phone's dialog is narrower than the calendar would like.
    expect(inlinePlace({ left: 193.5, width: 141.5 }, { left: 40, right: 335 })).toEqual({ width: 295, marginLeft: -153.5 });
  });

  test("renewal limits use inclusive local days across a month and DST", () => {
    const bounds = dateBounds(new Date(2024, 2, 31, 23, 59), new Date(2024, 3, 1, 0, 1));
    expect(bounds).toEqual({ min: "2024-03-31", max: "2024-04-01" });
    expect(clampDay("2024-03-30", bounds)).toBe(bounds.min);
    expect(moveDay(bounds.min, "ArrowLeft", false, bounds)).toBe(bounds.min);
    expect(moveDay(bounds.min, "ArrowRight", false, bounds)).toBe(bounds.max);
    expect(moveDay(bounds.max, "PageDown", true, bounds)).toBe(bounds.max);
    expect(localDay(dateOf(bounds.min))).toBe(bounds.min);
  });
});
