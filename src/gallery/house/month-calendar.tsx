import { useState } from "react";
import { today } from "@/house/format";
import { MonthCalendar, type MonthEvent } from "@/house/time/month-calendar";

export default function Sample() {
  const current = today();
  const [events, setEvents] = useState<MonthEvent[]>(() =>
    ["Proofs due", "Site visit", "Sign-off", "Press check", "Team lunch", "Copy review", "Dispatch", "Stocktake"].map(
      (title, i) => ({
        id: String(i),
        title,
        date: i < 3 ? current : `${current.slice(0, 7)}-${["04", "08", "14", "19", "27"][i - 3]}`,
      }),
    ),
  );
  return (
    <MonthCalendar
      label="Production dates"
      events={events}
      onAdd={async (date, title) => {
        const id = crypto.randomUUID();
        setEvents((rows) => [...rows, { id, date, title }]);
        return () => setEvents((rows) => rows.filter((r) => r.id !== id));
      }}
    />
  );
}
