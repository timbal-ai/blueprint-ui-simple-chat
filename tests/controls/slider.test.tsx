import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Slider } from "@/house/controls/slider";
import { sliderScale } from "@/house/controls/slider-model";
import { words } from "@/house/locale";

describe("Slider", () => {
  test("a live clock is not rounded until a person requests a change", () => {
    const scale = sliderScale([615.64], 0, 1440, 1);
    expect(scale.points).toEqual([615.64]);
    expect(scale.update(0, scale.destination(0, "ArrowRight", false)!)).toEqual([617]);
    expect(scale.update(0, scale.read(0.25))).toEqual([360]);
    expect(scale.update(0, scale.read(0.7))).toEqual([1008]);
    expect(scale.read(-0.1)).toBe(0);
    expect(scale.read(1.1)).toBe(1440);
  });

  test("arrows move one step; Shift and Page keys move ten; Tab is left to the browser", () => {
    const scale = sliderScale([40], 10, 90, 0.5);
    expect(scale.destination(0, "ArrowLeft", false)).toBe(39.5);
    expect(scale.destination(0, "ArrowUp", true)).toBe(45);
    expect(scale.destination(0, "PageUp", false)).toBe(45);
    expect(scale.destination(0, "PageDown", false)).toBe(35);
    expect(scale.destination(0, "Home", false)).toBe(10);
    expect(scale.destination(0, "End", false)).toBe(90);
    expect(scale.destination(0, "Tab", false)).toBeUndefined();
  });

  test("fractional steps snap to the requested precision and changes at an endpoint are deduplicated", () => {
    expect(sliderScale([0.2], 0, 1, 0.1).update(0, 0.2 + 0.1)).toEqual([0.3]);
    expect(sliderScale([0.12], 0.12, 2.5, 0.2).update(0, 0.32)).toEqual([0.3]);
    expect(sliderScale([0], 0, 1, 0.1).update(0, -1)).toBeUndefined();
    expect(sliderScale([], 0, 0, 1).position(0)).toBe("0%");
  });

  test("a range picks the nearer endpoint and cannot cross the other one", () => {
    const input = [10, 60];
    const scale = sliderScale(input, 0, 100, 5);
    expect(scale.closest(30)).toBe(0);
    expect(scale.closest(45)).toBe(1);
    expect(scale.limits(0)).toEqual({ min: 0, max: 60 });
    expect(scale.limits(1)).toEqual({ min: 10, max: 100 });
    expect(scale.update(0, 80)).toEqual([60, 60]);
    expect(scale.update(1, 0)).toEqual([10, 10]);
    expect(input).toEqual([10, 60]);
  });

  test("accessible values and tab stops reflect the supplied format, range and disabled state", () => {
    const props = { "aria-label": "Clock", min: 0, max: 1440, onValueChange: () => {} };
    const clock = renderToStaticMarkup(<Slider {...props} value={[720]} size="sm" formatValue={() => "12:00"} />);
    expect(clock).toContain('aria-valuenow="720"');
    expect(clock).toContain('aria-valuetext="12:00"');
    const range = renderToStaticMarkup(<Slider {...props} value={[10, 60]} disabled />);
    expect(range).toContain(words.slider.from("Clock"));
    expect(range).toContain(words.slider.to("Clock"));
    expect(range.match(/tabindex="-1"/gi)).toHaveLength(2);
    expect(range.match(/aria-disabled="true"/g)).toHaveLength(2);
  });
});
