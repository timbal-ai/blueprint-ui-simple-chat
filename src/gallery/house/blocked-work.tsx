import { useState } from "react";
import { BlockedWork, type StoppedWork, type StopReason } from "@/house/list/blocked-work";
import { addDays, today } from "@/house/format";

const DAY = 1440;
const reasons: StopReason[] = [
  { id: "part", label: "Part missing", limit: 3 * DAY },
  { id: "customer", label: "Customer to approve", limit: 2 * DAY },
  { id: "bench", label: "No bench free", limit: DAY },
  { id: "check", label: "Safety check failed", limit: DAY },
];
const at = (days: number, hour = "09:10") => `${addDays(today(), -days)}T${hour}:00Z`;

const start: StoppedWork[] = [
  { id: "J-318", title: "Cargo bike, rear hub", since: at(6), reason: "part", why: "The hub came in the wrong size and went back on Thursday.", waitsOn: "Veloz Parts", owner: "Nia Holt", stake: "Rental fleet, 1 of 8 off the road", next: "Order from the second supplier" },
  { id: "J-322", title: "Tourer, wheel and drivetrain", since: at(4), reason: "customer", why: "The estimate rose by 85 after opening the bottom bracket.", waitsOn: "Rae Quinn", owner: "Teo Valle", stake: "Leaves on Saturday", next: "Call the customer" },
  { id: "J-327", title: "Folding bike, brake lines", since: at(2, "15:40"), reason: "part", why: "No hose of that length left; the order closes at 16:00.", waitsOn: "Own stock", owner: "Nia Holt", next: "Add to today’s order" },
  { id: "J-330", title: "Child seat fitting", since: at(1, "11:05"), reason: "check", why: "The rack flexes under load: it cannot be handed over.", owner: "Drew Lane", stake: "Collected tomorrow", next: "Book a second check" },
  { id: "J-331", title: "E-bike, motor noise", since: at(0, "08:20"), reason: "bench", why: "Needs the lift, taken until noon.", owner: "Drew Lane", next: "Move to bench 2" },
  { id: "J-311", title: "Tandem, frame repair", since: at(9), reason: "part", why: "The welder has the frame.", waitsOn: "Forge & Co", chased: { label: "Asked for a date", at: at(0, "08:45"), again: addDays(today(), 1) } },
];

export default function BlockedWorkSample() {
  const [items, set] = useState(start);
  const chase = (item: StoppedWork, chased?: StoppedWork["chased"]) => set((rows) => rows.map((row) => (row.id === item.id ? { ...row, chased } : row)));
  return (
    <BlockedWork
      label="Stopped jobs"
      items={items}
      reasons={reasons}
      now={`${today()}T12:00:00Z`}
      onNext={(item) => chase(item, { label: item.next!, at: new Date().toISOString(), again: addDays(today(), 1) })}
      onUndo={(item) => chase(item)}
    />
  );
}
