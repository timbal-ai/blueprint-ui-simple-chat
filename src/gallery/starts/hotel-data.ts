import { createElement } from "react";

import type { PlanLevel, PlanPlace } from "@/house/figures/place-plan";
import { addDays, today } from "@/house/format";
import { Lock } from "@/house/icons";
import type { DocumentRow } from "@/house/record/document-list";

interface RoomJob {
  where: string;
  what: string;
  by: string;
  asked: string;
  act: string;
  state: "waiting" | "open" | "late";
  unsold?: boolean;
}

/** What is broken, by the room or the zone it is in. */
export const JOB_AT: Record<string, RoomJob> = {
  "402": { where: "Room 402", what: "No hot water in the shower", by: "Tomas Reyes · on it since 8:10", asked: "7:20", act: "Open", state: "open", unsold: true },
  "308": { where: "Room 308", what: "The key card does not open the door", by: "Reception · nobody has it", asked: "7:55", act: "Hand out", state: "waiting", unsold: true },
  "311": { where: "Room 311", what: "The television remote is lost", by: "Jun Park · after 402", asked: "Yesterday", act: "Open", state: "open" },
  "209": { where: "Room 209", what: "The cistern keeps running", by: "Jun Park", asked: "Yesterday", act: "Open", state: "open" },
  "214": { where: "Room 214", what: "The air conditioning drips over the bed. Guests arrive at 16:00.", by: "Reception · nobody has it", asked: "7:40", act: "Hand out", state: "waiting", unsold: true },
  "221": { where: "Room 221", what: "A loose basin tap", by: "Tomas Reyes", asked: "Yesterday", act: "Open", state: "open" },
  "105": { where: "Room 105", what: "Cracked balcony glass. The glazier has not confirmed the size.", by: "Ines Varga · stopped two days", asked: "3 days ago", act: "Call the glazier", state: "late" },
  kitchen: { where: "Kitchen", what: "The hood makes a metallic noise", by: "The chef · nobody has it", asked: "Yesterday", act: "Hand out", state: "waiting" },
  pool: { where: "Pool", what: "The pump trips the breaker. The part arrives tomorrow.", by: "Ines Varga · stopped since Friday", asked: "3 days ago", act: "Chase the part", state: "late" },
};

const place = (id: string, label: string, note?: string): PlanPlace => {
  const job = JOB_AT[id];
  return { id, label, note: note ?? undefined, state: job?.state, mark: job?.unsold ? createElement(Lock) : undefined, said: job?.unsold ? "not sold tonight" : undefined };
};

export function hotelLevels(): PlanLevel[] {
  const floors = [4, 3, 2, 1].map((floor) => ({
    id: String(floor),
    label: `Floor ${floor}`,
    places: Array.from({ length: 21 }, (_, index) => `${floor}${String(index + 1).padStart(2, "0")}`).map((id) => place(id, id.slice(1))),
  }));
  return [
    ...floors,
    { id: "ground", label: "Ground", wide: true, places: [place("kitchen", "Kitchen", "1 repair"), place("pool", "Pool", "Part tomorrow"), place("garage", "Garage", "Lift check in 6 days"), place("boiler", "Boiler room", "Nothing open")] },
  ];
}

export const CREW_LOAD = [
  { label: "Tomas Reyes", value: 3 },
  { label: "Jun Park", value: 2 },
  { label: "Ines Varga", value: 4 },
];

export const HOTEL_CHECKS: DocumentRow[] = [
  { id: "c1", name: "Water safety", kind: "Boiler room", expires: addDays(today(), -3) },
  { id: "c2", name: "Lift", kind: "Garage", expires: addDays(today(), 6) },
  { id: "c3", name: "Boilers", kind: "Boiler room", expires: addDays(today(), 18) },
  { id: "c4", name: "Extinguishers", kind: "Every floor", expires: addDays(today(), 41) },
];

export const HOTEL_DAYS = [3, 5, 2, 4, 6, 3, 7].map((count, index) => ({ date: addDays(today(), index - 6), count }));
