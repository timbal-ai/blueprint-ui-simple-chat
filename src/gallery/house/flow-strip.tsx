import { useState } from "react";

import { Panel } from "@/house/layout/panel";
import { FlowStrip, type FlowStep } from "@/house/list/flow-strip";

import { FLOW, ORDERS } from "./flow-strip-data";

/**
 * Nine steps from an order to the door, each with how many orders stand on it
 * and, where a person takes part, a word that says so; what a step does is a
 * hover away. Pick a step and the orders under it narrow to it. Narrow the
 * frame: five over four, three by three, then a numbered list.
 */
export default function FlowStripSample() {
  const [picked, setPicked] = useState<string | null>(null);
  const steps: FlowStep[] = FLOW.map(({ brief, ...step }) => ({
    ...step,
    count: ORDERS.filter((order) => order.step === step.id).length,
    detail: (
      <span className="flex flex-col gap-1">
        <span>System: {brief.system}</span>
        <span>Team: {brief.team}</span>
      </span>
    ),
  }));
  const shown = picked ? ORDERS.filter((order) => order.step === picked) : ORDERS;
  const title = FLOW.find((step) => step.id === picked)?.title;

  return (
    <div className="flex w-full flex-col gap-4">
      <Panel title="From the order to the door" aside={`${ORDERS.length} open`}>
        <div className="px-4 pb-4">
          <FlowStrip steps={steps} label="Steps of an order" active={picked ? [picked] : []} onPick={setPicked} />
        </div>
      </Panel>
      <Panel title={title ?? "Every open order"} aside={`${shown.length}`}>
        <ul className="flex flex-col px-4 pb-3">
          {shown.slice(0, 6).map((order) => (
            <li key={order.id} className="flex items-center justify-between gap-3 border-t border-hairline py-2 text-sm first:border-t-0">
              <span className="text-ink tabular-nums">{order.id}</span>
              <span className="truncate text-ink-secondary">{order.customer}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
