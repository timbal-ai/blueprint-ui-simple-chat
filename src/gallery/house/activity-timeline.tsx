import { useState } from "react";

import { SectionHeading } from "@/house/layout/panel";
import { ActivityTimeline } from "@/house/record/activity-timeline";

import { EVENTS, TODAY } from "./record-parts-data";

/**
 * A technician's history as the last section of their page: a note box,
 * then what happened under its day, newest first; the expired certificate
 * and the pay sent carry their state's tone, the rest stay neutral. Older
 * events fold.
 */
export default function ActivityTimelineSample() {
  const [events, setEvents] = useState(EVENTS);
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
      <SectionHeading title="History" />
      <ActivityTimeline
        label="History of Marta Pons"
        events={events}
        today={TODAY}
        visible={5}
        author="Alex Moreno"
        onNote={(text) => setEvents((current) => [{ id: `n${current.length + 1}`, at: `${TODAY}T10:30:00`, kind: "note", title: "Note", who: "You", body: text }, ...current])}
      />
    </div>
  );
}
