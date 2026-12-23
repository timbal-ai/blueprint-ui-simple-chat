import { time } from "@/house/format";
import { useState } from "react";
import { toast } from "@/house/controls/toast";
import type { ActivityEvent } from "@/house/record/activity-timeline";
import { ResponseLog } from "@/house/reliability/response-log";

export default function ResponseSample() {
  const [events, set] = useState<ActivityEvent[]>(() => [
    { id: "1", at: new Date(Date.now() - 1320000).toISOString(), title: "Export queue exceeded five minutes", kind: "alert" },
    { id: "4", at: new Date(Date.now() - 1200000).toISOString(), title: "Accepted by the infrastructure rotation", kind: "done" },
    { id: "2", at: new Date(Date.now() - 840000).toISOString(), title: "Paused historical exports", who: "Eva Mar", kind: "change" },
    {
      id: "3",
      at: new Date(Date.now() - 480000).toISOString(),
      title: "Added two workers · backlog fell from 680 to 91",
      who: "Teo Snow",
      kind: "change",
    },
  ]);
  return (
    <ResponseLog
      label="Production incidents"
      commander="Eva Mar"
      severity="P2"
      phase={`Observing · ${time(events.find((e) => e.id === "3")?.at)}`}
      events={events}
      incident={{
        id: "OPS-812",
        note: "All environments · local time",
        summary: "Export files arriving late",
        scope: `Dispatch, Archive · ${time(events.find((e) => e.id === "1")?.at)} · 22 min`,
        role: "Incident lead · infrastructure",
        open: 1,
        closed: "OPS-809 · P3 · 18 min",
        details: "Only scheduled exports are affected. Resume bulk requests when the backlog stays below 50 for ten minutes.",
      }}
      onCall={() => {
        toast.success("Simulated call to Eva Mar");
      }}
      onPost={(title) =>
        set([{ id: crypto.randomUUID(), at: new Date().toISOString(), title, who: "Eva Mar", kind: "message" }, ...events])
      }
    />
  );
}
