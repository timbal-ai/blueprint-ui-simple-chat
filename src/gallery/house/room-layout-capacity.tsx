import { RoomLayoutCapacity } from "@/house/planning/room-layout-capacity";

export default function RoomLayoutCapacitySample() {
  return <RoomLayoutCapacity label="Cedar Hall" initialGuests={38} className="mx-auto max-w-lg" layouts={[
    { id: "tables", label: "Classroom", rows: [6,6,6,6,6] },
    { id: "chairs", label: "Theater", rows: [8,10,10,10,10,8] },
  ]} />;
}
