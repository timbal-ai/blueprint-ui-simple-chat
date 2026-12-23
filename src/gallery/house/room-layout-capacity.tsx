import { RoomLayoutCapacity } from "@/house/planning/room-layout-capacity";

export default function RoomLayoutCapacitySample() {
  return (
    <RoomLayoutCapacity
      label="Cedar Hall · Mezzanine"
      detail="Volunteer briefing · 15 February, 09:30"
      initialGuests={27}
      layouts={[
        {
          id: "tables",
          label: "Workstations",
          desks: true,
          detail: "Shared tables with power outlets",
          rows: [6, 6, 6, 6],
        },
        { id: "chairs", label: "Lecture", detail: "Forward-facing rows with a central aisle", rows: [8, 8, 8, 8, 8] },
      ]}
    />
  );
}
