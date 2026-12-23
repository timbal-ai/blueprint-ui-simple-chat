import { useState } from "react";
import { advanceQueue } from "@/house/planning/capacity";
import { ServiceWalkInQueue, type Counter, type CounterAction } from "@/house/planning/service-walk-in-queue";
const ago = (n: number) => new Date(Date.now() - n * 60000).toISOString();
const tickets = Object.fromEntries(
  ["New card", "Key collection", "Parking permit", "Mail forwarding"].map((service, i) => [
    `A-04${i + 1}`,
    { service, since: ago(16 - i * 4) },
  ]),
);

export default function ServiceWalkInQueueSample() {
  const [queue, setQueue] = useState<{ counters: Counter[]; waiting: string[] }>({
    counters: [
      { id: "a", label: "Desk 1", agent: "Rio West" },
      { id: "b", label: "Desk 2", agent: "Mina Lowe", ticket: "A-041" },
    ],
    waiting: ["A-042", "A-043", "A-044"],
  });
  const [history, log] = useState<(CounterAction & { at: string })[]>([
    { type: "call", counter: "b", ticket: "A-041", at: ago(7) },
  ]);
  return (
    <ServiceWalkInQueue
      label="Visitor desk"
      detail="Riverside campus · Today"
      tickets={tickets}
      history={history}
      {...queue}
      onAction={(action) => {
        const next = advanceQueue(queue.counters, queue.waiting, action);
        if (!next) throw new Error("Ticket changed");
        setQueue(next);
        log([{ ...action, at: ago(0) }, ...history]);
      }}
    />
  );
}
