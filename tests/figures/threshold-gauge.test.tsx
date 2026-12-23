import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { ThresholdGauge } from "@/house/figures/threshold-gauge";
import { thresholdScale } from "@/house/figures/threshold-scale";

const usage = { min: 300, warning: 450, limit: 500, max: 550 };

test("the warning and limit include the exact reading, independently of the minimum", () => {
  expect(thresholdScale({ ...usage, value: 400 }).ratio).toBeCloseTo(0.4);
  expect(thresholdScale({ ...usage, value: 449 }).status).toBe(0);
  expect(thresholdScale({ ...usage, value: 450 }).status).toBe(1);
  expect(thresholdScale({ ...usage, value: 500 }).status).toBe(2);
  expect(thresholdScale({ ...usage, min: 0, warning: 0, value: 0 }).status).toBe(1);
});

test("the pointer stops at either end; collapsed bounds still give usable geometry", () => {
  expect(thresholdScale({ ...usage, value: -20 }).ratio).toBe(0);
  expect(thresholdScale({ ...usage, value: 960 }).ratio).toBe(1);
  const scale = thresholdScale({ ...usage, min: 550, value: 550 });
  expect(Number.isFinite(scale.point.y)).toBe(true);
  expect(scale.track).not.toContain("NaN");
});

test("an overrun is still spoken and displayed in the caller's units", () => {
  const html = renderToStaticMarkup(<ThresholdGauge {...usage} value={600} caption="Hours" label="Service"
    warningLabel="Soon" limitLabel="Due" statusLabels={["OK", "Soon", "Late"]} format={(n) => `${n} h`} />);
  expect(html).toContain('role="meter"');
  expect(html).toContain('aria-valuenow="550"');
  expect(html).toContain('aria-valuetext="600 h, Late"');
  expect(html).toContain(">600 h<");
});
