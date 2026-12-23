import { useState } from "react";

import { Elapsed } from "@/house/live/elapsed";
import { Panel, PanelEmpty } from "@/house/layout/panel";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { toast } from "@/house/controls/toast";

/** Seconds each caller had waited when the sample opened. */
const CALLS = [
  { id: "c-1", caller: "Mara Ellison", reason: "Order 2041 has not arrived", waited: 452 },
  { id: "c-2", caller: "Tomas Reyes", reason: "Refund for a returned print", waited: 293 },
  { id: "c-3", caller: "Ines Varga", reason: "Change a delivery address", waited: 160 },
  { id: "c-4", caller: "Jun Park", reason: "Wrong VAT number on an invoice", waited: 70 },
  { id: "c-5", caller: "Ada Lindqvist", reason: "A question about a gift card", waited: 25 },
];

const WARN = 2;
const ALERT = 5;

const queued = () => {
  const now = Date.now();
  return CALLS.map((call) => ({ ...call, since: now - call.waited * 1000 }));
};

/**
 * Five calls waiting, the oldest first, each clock ticking on one shared
 * timer: amber past two minutes, red past five (the second call turns red a
 * few seconds in). Answering takes a call off the queue; an empty queue
 * says so, and Reset brings the calls back.
 */
export default function ElapsedSample() {
  const [queue, setQueue] = useState(queued);
  const oldest = queue[0];

  function answer(id: string, caller: string) {
    setQueue(queue.filter((call) => call.id !== id));
    toast(`Answered ${caller}`);
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
      <Panel
        title="Waiting calls"
        hint={`Amber past ${WARN} minutes, red past ${ALERT}. The clock starts when a call joins the queue.`}
        aside={oldest ? <Elapsed since={oldest.since} label="Longest" warn={WARN} alert={ALERT} /> : null}
      >
        {queue.length === 0 ? (
          <PanelEmpty>Nobody is waiting.</PanelEmpty>
        ) : (
          <ul className="flex flex-col pb-2">
            {queue.map((call) => (
              <li key={call.id} className="flex min-w-0 items-center gap-3 px-4 py-2">
                <Avatar name={call.caller} size="sm" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm text-ink">{call.caller}</span>
                  <span className="truncate text-xs text-ink-tertiary">{call.reason}</span>
                </span>
                <Elapsed since={call.since} warn={WARN} alert={ALERT} className="text-sm" />
                <Button variant="secondary" size="xs" onClick={() => answer(call.id, call.caller)}>
                  Answer
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      {queue.length < CALLS.length ? (
        <Button variant="secondary" size="sm" className="self-start" onClick={() => setQueue(queued())}>
          Reset
        </Button>
      ) : null}
    </div>
  );
}
