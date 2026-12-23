import { useState } from "react";
import { advanceQueue } from "@/house/planning/capacity";
import { ServiceWalkInQueue, type Counter } from "@/house/planning/service-walk-in-queue";

export default function ServiceWalkInQueueSample() {
  const [queue,setQueue] = useState<{ counters: Counter[]; waiting: string[] }>({
    counters: [{ id: "a", label: "Counter 1", ticket: "A-041" }, { id: "b", label: "Counter 2", ticket: undefined }],
    waiting: ["A-042","A-043","A-044","A-045","A-046"],
  });
  return <ServiceWalkInQueue label="Visitor desk" className="mx-auto max-w-lg" {...queue} onAction={action => {
    const next = advanceQueue(queue.counters,queue.waiting,action);
    if (!next) throw new Error("Ticket changed");
    setQueue(next);
  }} />;
}

