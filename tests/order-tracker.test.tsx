import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { words } from "@/house/locale";
import { OrderTracker } from "@/house/record/order-tracker";

describe("OrderTracker", () => {
  const order = {
    label: "Dispatch",
    eta: "Today",
    steps: [
      { id: "a", label: "Confirmed", time: "09:00" },
      { id: "b", label: "On the road", time: "12:10" },
      { id: "c", label: "Delivered", time: "16:30" },
    ],
    step: 1,
  };

  test("uses a single zero-based current step and hides future times", () => {
    const html = render(<OrderTracker {...order} />);
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html).toContain("09:00");
    expect(html).toContain("12:10");
    expect(html).not.toContain("16:30");
    for (const status of [words.tracking.done, words.tracking.current, words.tracking.upcoming]) {
      expect(html).toContain(`, ${status}<`);
    }
  });

  test("bounds invalid indices and handles empty and single-step records", () => {
    expect(render(<OrderTracker {...order} steps={[]} />)).toBe("");
    for (const step of [-2, NaN, 0.9]) {
      const html = render(<OrderTracker {...order} step={step} />);
      expect(html).toContain("09:00");
      expect(html).not.toContain("12:10");
    }
    expect(render(<OrderTracker {...order} step={30} />)).toContain("16:30");
    const one = render(<OrderTracker {...order} steps={order.steps.slice(2)} />);
    expect(one).toContain('aria-current="step"');
    expect(one).not.toContain(words.tracking.upcoming);
  });

  test("only a tracking number enables copying; empty logs have no disclosure", () => {
    const carrier = { name: "Transportes" };
    const html = render(<OrderTracker {...order} carrier={carrier} events={[]} />);
    expect(html).toContain(carrier.name);
    expect(html).not.toContain("<button");
    const tracked = render(<OrderTracker {...order} carrier={{ ...carrier, tracking: "ABC-001" }} />);
    expect(tracked).toContain("ABC-001");
    expect(tracked).toContain(`aria-label="${words.tracking.copy}"`);
  });

  test("history starts collapsed, with its supplied label and location", () => {
    const events = [{ id: "x", title: "Loaded", time: "Yesterday", location: "Madrid" }];
    const html = render(<OrderTracker {...order} events={events} logLabel="History" />);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("History");
    expect(html).toContain("Yesterday · Madrid");
    expect(html).toContain(`id="${html.match(/aria-controls="([^"]+)"/)?.[1]}" hidden`);
  });
});
