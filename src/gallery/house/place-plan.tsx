import { useState } from "react";

import { PlacePlan, type PlanLevel, type PlanPlace } from "@/house/figures/place-plan";

const BUSY: Record<string, Pick<PlanPlace, "state" | "planned" | "note">> = {
  "A-04": { state: "late", note: "Pallet since Friday" },
  "A-09": { state: "open" },
  "A-10": { state: "open" },
  "B-02": { state: "waiting" },
  "B-07": { state: "open", planned: true },
  "C-05": { state: "done" },
  "C-11": { state: "waiting", planned: true },
};

const LEVELS: PlanLevel[] = [
  ...["A", "B", "C"].map((aisle) => ({
    id: aisle,
    label: `Aisle ${aisle}`,
    places: Array.from({ length: 12 }, (_, index) => {
      const id = `${aisle}-${String(index + 1).padStart(2, "0")}`;
      return { id, label: id.slice(2), ...BUSY[id] };
    }),
  })),
  { id: "yard", label: "Yard", wide: true, places: [
    { id: "dock-1", label: "Dock 1", state: "open", note: "Truck since 9:20" },
    { id: "dock-2", label: "Dock 2", note: "Free until 11:00" },
    { id: "cold", label: "Cold room", state: "late", note: "7 °C, over its limit" },
  ] },
];

/** A warehouse by its aisles: press a bay to read it. */
export default function PlacePlanSample() {
  const [picked, setPicked] = useState("A-04");
  return <PlacePlan label="Bays of the warehouse" levels={LEVELS} selected={picked} onSelect={(place) => setPicked(place.id)} />;
}
