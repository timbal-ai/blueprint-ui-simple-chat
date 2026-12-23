import { useState } from "react";
import { dayMonthYear } from "@/house/format";
import { toast } from "@/house/controls/toast";
import { SubscriptionPauseCalendar } from "@/house/money/subscription-pause-calendar";
export default function SubscriptionPauseCalendarSample() {
  const [charges, set] = useState(
    ["2027-01-12", "2027-02-12", "2027-03-12", "2027-04-12"].map((date) => ({ date, id: date, label: "Studio", amount: 2995 })),
  );
  return (
    <SubscriptionPauseCalendar
      className="mx-auto w-full max-w-md"
      label="Pause Studio"
      charges={charges}
      onPause={({ skip, resume }) => {
        set(charges.filter((c) => !skip.includes(c.id)));
        toast.success("Resumes " + dayMonthYear(resume.date));
      }}
    />
  );
}
