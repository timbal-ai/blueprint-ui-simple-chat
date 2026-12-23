import { useState } from "react";
import { WorkshopWaitlist, type SeatRequest } from "@/house/planning/workshop-waitlist";
import { Button } from "@/stacks/ui/button";

export default function WorkshopWaitlistSample() {
  const [requests, setRequests] = useState<SeatRequest[]>(() =>
    ["Alma Ruiz", "Ivo Cruz", "Lea Tan"].map((label, i) => ({
      id: label,
      label,
      joined: `2027-02-0${i + 1}`,
      state: "waiting",
    })),
  );
  const pending = requests.find((request) => request.state === "pending");
  const update = (id: string, state: SeatRequest["state"]) =>
    setRequests((list) => list.map((item) => (item.id === id ? { ...item, state } : item)));
  const roster = [
    "Eli Page",
    "Jan Reyes",
    "Isla Wood",
    "Anil Patel",
    "Bea Ford",
    "Toni Glass",
    "Fran Vidal",
    ...requests.filter((r) => r.state === "accepted").map((r) => r.label),
  ];
  return (
    <div className="flex flex-col gap-4">
      <WorkshopWaitlist
        label="Wheel throwing"
        detail="Saturday 13 Feb · 14:00–16:00 · Tutor: Mel Moss"
        roster={roster}
        cancellation="Oli Perry withdrew at 13:20"
        deadline="2027-02-11T17:30:00Z"
        capacity={8}
        enrolled={roster.length}
        requests={requests}
        onOffer={(id) => update(id, "pending")}
      />
      {pending && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span className="mr-auto text-body text-ink-secondary">Simulate {pending.label}’s reply</span>
          <Button variant="outline" size="sm" onClick={() => update(pending.id, "declined")}>
            Pass
          </Button>
          <Button variant="outline" size="sm" onClick={() => update(pending.id, "accepted")}>
            Accept
          </Button>
        </div>
      )}
    </div>
  );
}
