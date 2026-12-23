import { useState } from "react";
import { Itinerary, type TripLeg } from "@/house/time/itinerary";
import { Button } from "@/stacks/ui/button";
import { toast } from "@/house/controls/toast";

export default function Sample() {
  const [legs, setLegs] = useState<TripLeg[]>([
    {
      id: "1",
      kind: "flight",
      status: "confirmed",
      label: "Coastal 52",
      from: { place: "San Francisco", at: "2026-12-04T19:00Z", zone: "America/Los_Angeles" },
      to: { place: "Chicago", at: "2026-12-04T23:15Z", zone: "America/Chicago" },
    },
    {
      id: "2",
      kind: "flight",
      status: "changed",
      label: "North Air 237",
      from: { place: "Chicago", at: "2026-12-05T01:00Z", zone: "America/Chicago" },
      to: { place: "London", at: "2026-12-05T08:45Z", zone: "Europe/London" },
    },
    {
      id: "3",
      kind: "hotel",
      status: "pending",
      label: "The Yard · Shoreditch",
      from: { place: "Check-in", at: "2026-12-05T14:00Z", zone: "Europe/London" },
      to: { place: "Check-out", at: "2026-12-07T11:00Z", zone: "Europe/London" },
    },
    {
      id: "4",
      kind: "train",
      status: "confirmed",
      label: "Channel Express 14",
      from: { place: "London", at: "2026-12-07T12:10Z", zone: "Europe/London" },
      to: { place: "Paris", at: "2026-12-07T14:32Z", zone: "Europe/Paris" },
    },
  ]);
  function update(id: string, status: TripLeg["status"]) {
    setLegs((rows) => rows.map((r) => (r.id === id ? { ...r, status } : r)));
  }
  return (
    <div className="mx-auto w-full max-w-xl">
      <Itinerary
        label="Design week · London"
        legs={legs}
        actions={(leg) => (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              update(leg.id, leg.status === "confirmed" ? "pending" : "confirmed");
              toast(leg.label, { action: { label: "Undo", onClick: () => update(leg.id, leg.status) } });
            }}
          >
            {leg.status === "confirmed" ? "Flag for review" : "Mark confirmed"}
          </Button>
        )}
      />
    </div>
  );
}
