import { expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { AgentSteps } from "../src/house/live/agent-steps";
import { runSteps } from "../src/house/live/agent-steps-model";
import { RunCard } from "../src/house/conversation/run-card";

const plan = [
  { key: "first", label: "Read" },
  { key: "second", label: "Review" },
  { key: "last", label: "Finish" },
];
const seen = {
  second: { state: "running", label: "Check", detail: "Comparing" },
  first: { state: "done" },
  other: { state: "done" },
} as const;

test("the plan fixes the order; only known steps count", () => {
  const steps = runSteps(plan, seen, "running");
  expect(steps.map((step) => step.status)).toEqual(["done", "running", "pending"]);
  expect(steps[1]).toEqual({ id: "second", label: "Check", detail: "Comparing", status: "running" });
});

test("failure marks the current step and stops unreached ones", () => {
  expect(runSteps(plan, seen, "failed").map((step) => step.status)).toEqual(["done", "failed", "stopped"]);
  expect(runSteps(plan, { first: { state: "failed" } }, "failed")[0].status).toBe("failed");
  expect(runSteps(plan, seen, "done").filter((step) => step.status === "done")).toHaveLength(1);
});

test("a read-only run has a fold, no stop action, and counts completed steps only", () => {
  const props = { agent: "Helper", title: "Review", seen, state: "running" } as const;
  expect(render(<AgentSteps {...props} plan={[]} />)).toBe("");
  const markup = render(<AgentSteps {...props} plan={plan} />);
  expect(markup.match(/<button\b/g)).toHaveLength(1);
  expect(markup).toContain('aria-valuemax="3" aria-valuenow="1"');
});

test("pause and stop each require their own handler", () => {
  const props = { title: "Review", steps: runSteps(plan, seen, "running"), status: "running" } as const;
  const unexpected = () => { throw new Error("Unexpected action during render"); };
  const count = (extra: { onPause?: () => void; onStop?: () => void }) =>
    render(<RunCard {...props} {...extra} />).match(/<button\b/g)?.length;
  expect(count({ onPause: unexpected })).toBe(2);
  expect(count({ onStop: unexpected })).toBe(2);
  expect(count({ onPause: unexpected, onStop: unexpected })).toBe(3);
});
