import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { Select } from "@/house/controls/select";
import { FilterSelect } from "@/house/layout/filter-select";
import { PillMenu } from "@/house/report/pill-menu";
import { PeriodPicker } from "@/house/time/period-picker";

const noop = () => undefined;
const options = [{ value: "north", label: "North" }, { value: "south", label: "South" }];
const all = { value: "all", label: "All depots" };

/** The classes of the button that opens each dropdown. */
const face = (html: string) => (/<button[^>]*class="([^"]*)"/.exec(html)?.[1] ?? "").split(" ");

describe("the dropdowns over a view", () => {
  test("a filter, the period and a menu wear one pill, so a row of them is one height", () => {
    const row = [
      <FilterSelect label="Depot" value="all" onValueChange={noop} options={options} all={all} />,
      <PeriodPicker value={{ from: "2026-12-01", to: "2026-12-07" }} onChange={noop} presets={[]} bounds={{ min: "2026-01-01", max: "2026-12-31" }} today="2026-12-24" />,
      <PillMenu label="Saved view" groups={[]} />,
    ];
    for (const piece of row) {
      const classes = face(render(piece));
      expect(classes).toContain("pill");
      // Nothing of its own that could change the pill's height or corners.
      expect(classes.filter((name) => /^(h|min-h|py|p|rounded|text)-|choice-trigger|form-field/.test(name))).toEqual([]);
    }
  });

  test("a field in a form keeps the field's face", () => {
    expect(face(render(<Select label="Depot" value="north" onValueChange={noop} options={options} />))).toContain("choice-trigger");
  });
});
