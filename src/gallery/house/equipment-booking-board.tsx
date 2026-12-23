import { useState } from "react";
import { EquipmentBookingBoard, type Reservation } from "@/house/planning/equipment-booking-board";
const items = [
  { id: "A07", label: "Field recorder", meta: "A07" },
  { id: "M12", label: "Stereo pair", meta: "M12" },
];
export default function Sample() {
  const [bookings, update] = useState<Reservation[]>([
    { item: "A07", title: "Sound check", owner: "Gil Ruiz", start: 9, end: 11 },
    { item: "A07", title: "City sounds", owner: "Inés Luna", start: 15, end: 18 },
    { item: "M12", title: "Wildlife", owner: "Ari Wells", start: 10, end: 12 },
    { item: "M12", title: "Auditions", owner: "Noel Gray", start: 14, end: 16 },
  ]);
  return (
    <EquipmentBookingBoard
      label="Audio desk · North wing"
      date="2027-02-03"
      request="Oral history · Luz Peña"
      items={items}
      bookings={bookings}
      from={9}
      to={19}
      initialStart={11}
      initialEnd={13}
      onReserve={(start, end, ids) =>
        update([...bookings, ...ids.map((item) => ({ item, start, end, title: "Oral history", owner: "Luz Peña" }))])
      }
    />
  );
}
