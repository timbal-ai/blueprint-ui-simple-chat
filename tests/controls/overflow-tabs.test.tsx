import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { tabFit } from "@/house/controls/tab-fit";
import { TabsOverflow } from "@/house/controls/tabs-overflow";
import { ToggleGroup } from "@/house/controls/toggle-group";

const options = [
  { value: "a", label: "One" },
  { value: "b", label: "Two", disabled: true },
  { value: "c", label: "Three" },
];

describe("narrow tab strips", () => {
  test("reserve the chosen label instead of More, but release its space when everything fits", () => {
    const widths = [70, 80, 90, 110];
    expect(tabFit(230, widths, 70, 0, 4, 22)).toBe(2);
    expect(tabFit(230, widths, 70, 3, 4, 22)).toBe(1);
    expect(tabFit(362, widths, 70, 3, 4, 22)).toBe(4);
    expect(tabFit(102, widths, 70, 3, 4, 22)).toBe(0);
    expect(tabFit(0, [], 70, -1, 4, 22)).toBe(0);
  });

  test("a disabled tab cannot own the panel or the tab stop", () => {
    const html = render(<TabsOverflow label="Records" items={options.map((o) => ({ ...o, content: `Selected ${o.label}` }))} value="b" />);
    expect(html).toContain('role="tabpanel"');
    expect(html).toContain("Selected One");
    expect(html).not.toContain("Selected Two");
    expect(html.match(/tabindex="0"/gi)).toHaveLength(1);
  });
});

test("independent choices are pressed buttons, not radios; both have a single tab stop", () => {
  const multiple = render(<ToggleGroup type="multiple" items={options} value={["a", "c"]} aria-label="Layers" />);
  expect(multiple.match(/aria-pressed="true"/g)).toHaveLength(2);
  expect(multiple.match(/tabindex="0"/gi)).toHaveLength(1);
  expect(multiple).not.toContain('role="radio"');
  const single = render(<ToggleGroup type="single" items={options} defaultValue="c" aria-label="View" />);
  expect(single).toContain('role="radiogroup"');
  expect(single.match(/aria-checked="true"/g)).toHaveLength(1);
  expect(single.match(/tabindex="0"/gi)).toHaveLength(1);
});
