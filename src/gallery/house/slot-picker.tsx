import { useState } from "react";

import { toast } from "@/house/controls/toast";
import { addDays, dateTime, today } from "@/house/format";
import { SlotPicker, type SlotDay } from "@/house/time/slot-picker";

const HOURS = ["09:00", "09:45", "10:30", "12:00", "15:15", "16:00", "17:30"];

/** A week of a workshop's free hours: the second day is full, the others have what the diary leaves. */
const WEEK: SlotDay[] = Array.from({ length: 7 }, (_, index) => {
  const date = addDays(today(), index + 1);
  return { date, slots: index === 1 ? [] : HOURS.filter((_, hour) => (hour + index) % 3 !== 0).map((hour) => `${date}T${hour}:00Z`) };
});

export default function SlotPickerSample() {
  const [days, setDays] = useState(WEEK);
  return (
    <SlotPicker
      label="Book a service visit"
      className="mx-auto w-full max-w-lg"
      days={days}
      duration={45}
      bookLabel="Book visit"
      onBook={(slot) => {
        setDays((current) => current.map((day) => ({ ...day, slots: day.slots.filter((free) => free !== slot) })));
        toast.success(`Booked for ${dateTime(slot)}`);
      }}
    />
  );
}
