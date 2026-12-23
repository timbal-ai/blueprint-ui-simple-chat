import { useState } from "react";
import { toast } from "@/house/controls/toast";
import type { ActivityEvent } from "@/house/record/activity-timeline";
import { DutyRoster, ResponseLog, type DutySlot } from "@/house/reliability/response-log";

const slots: DutySlot[] = [
  { role: "Primary", detail: "Until 18:00", person: { id: "a", name: "Eva Mar" } },
  { role: "Backup", detail: "After 5 min", person: { id: "b", name: "Teo Snow" } },
  { role: "Escalation", detail: "After 15 min", person: { id: "c", name: "Uma Dale" } },
  { role: "Next shift", detail: "18:00–22:00", person: null },
];

export default function ResponseSample() {
  const [events, set] = useState<ActivityEvent[]>(() => [
    { id: "1", at: new Date(Date.now() - 1320000).toISOString(), title: "Export queue exceeded five minutes", kind: "alert" },
    { id: "2", at: new Date(Date.now() - 840000).toISOString(), title: "Paused historical exports", who: "Eva Mar", kind: "change" },
    { id: "3", at: new Date(Date.now() - 480000).toISOString(), title: "Added two workers", who: "Teo Snow", kind: "change" },
  ]);
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
      <ResponseLog label="Delayed exports" commander="Eva Mar" severity="SEV 2" phase="Monitoring" events={events}
        onPost={title => set([{ id: crypto.randomUUID(), at: new Date().toISOString(), title, who: "Eva Mar", kind: "message" }, ...events])} />
      <DutyRoster label="Platform on call" slots={slots} onCall={id => { toast.success(`Simulated call to ${slots.find(slot => slot.person?.id === id)?.person?.name}`); }} />
    </div>
  );
}
