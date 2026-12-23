import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { cycleProgress, divider, estimate, slideStops, summarizeReviews, type Review } from "@/house/record/record-metrics";
import { ReviewSummary } from "@/house/record/review-summary";
import { ProductSelection } from "@/house/stock/product-selection";
import { CompareSlider } from "@/house/record/compare-slider";
import { ProfileHeader } from "@/house/record/profile-header";

test("all reviews count, including ties, with a stable empty result", () => {
  const base = { author: "", date: "2026-10-11", title: "", body: "", helpful: 0 };
  const reviews: Review[] = [{ ...base, id: "a", stars: 5 }, { ...base, id: "b", stars: 1 }];
  expect(summarizeReviews(reviews)).toEqual({ counts: [1, 0, 0, 0, 1], average: 3 });
  expect(summarizeReviews([]).average).toBe(0);
  expect(renderToStaticMarkup(<ReviewSummary reviews={[]} />)).not.toContain("NaN");
});

test("sprint state excludes future snapshots and respects zero scope and overcompletion", () => {
  function at(today: string, scope = 5) {
    return cycleProgress("2026-03-29", "2026-03-30", today, [2, 6].map(completed => ({ scope, completed, inProgress: 0 })));
  }
  expect(at("2026-03-28").status).toBe("upcoming");
  expect(at("2026-03-29").days).toHaveLength(1);
  expect(at("2026-03-29").left).toBe(1);
  expect(at("2026-03-30").status).toBe("done");
  expect(at("2026-03-31", 8).status).toBe("late");
  expect(at("2026-03-30", 0).status).not.toBe("done");
});

test("ramp rounds half a cent upward only at the annual total", () => {
  const task = { label: "", percent: 100, rampWeeks: 2 };
  expect(estimate(task, 1, 1, 1).total).toBe(52);
  expect(estimate(task, 1, 1, 11).total).toBe(567);
  expect(estimate({ ...task, percent: 33, rampWeeks: 1 }, 1, 1, 1).total).toBe(17);
  expect(estimate({ ...task, percent: 140, rampWeeks: 99 }, 3, 4, 100).total).toBe(31800);
  expect(estimate(task, 0, 5, 2).weeks).toEqual(Array(52).fill(0));
});

test("divider snap leaves one-step keyboard movements intact", () => {
  expect(divider(49, true)).toBe(50);
  expect(divider(49)).toBe(49);
  expect(divider(-2)).toBe(0);
  const markup = renderToStaticMarkup(<CompareSlider label="Proof" vertical defaultValue={101} before="A" after="B" />);
  expect(markup).toContain('aria-valuenow="100"');
  expect(markup).toContain('aria-orientation="vertical"');
});

test("carousel has one final stop when several cards fit", () => {
  expect(slideStops([0, 120, 240, 360], 239)).toEqual([0, 120, 239]);
  expect(slideStops([0, 120], 0)).toEqual([0]);
  expect(slideStops([], 0)).toEqual([]);
});

test("unsafe profile links do not render", () => {
  const html = renderToStaticMarkup(<ProfileHeader name="R" handle="@r" bio="" joined="2026-03-01" otherFollowers={1}
    following onFollowChange={() => {}} onMessage={() => {}} tabs={[]} link={{ href: "javascript:alert(1)", label: "Site" }} />);
  expect(html).not.toContain("javascript:");
});

test("product keeps its original picker and accepts media, swatches, segments and a sibling review slot", () => {
  const props = { label: "Bag", variants: [{ id: "B", color: "Ocean", size: "S", stock: 2, price: 101 }],
    reviews: { average: 4, count: 1 }, onAdd: () => () => {} };
  expect(renderToStaticMarkup(<ProductSelection {...props} />)).not.toContain("radiogroup");
  const html = renderToStaticMarkup(<ProductSelection {...props} segments swatches={{ Ocean: "var(--brand)" }}
    media={color => `View: ${color}`} reviewsSlot={<div>Customer feedback</div>} />);
  expect(html).toContain("View: Ocean");
  expect(html).toContain("Customer feedback");
  expect(html.match(/role="radiogroup"/g)).toHaveLength(2);
});
