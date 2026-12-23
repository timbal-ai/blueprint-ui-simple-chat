import { useState } from "react";
import { SubscriptionPauseCalendar } from "@/house/money/subscription-pause-calendar";
export default function Sample() {
  const [skip, set] = useState(0);
  return (
    <SubscriptionPauseCalendar
      label="Payment break"
      savedSkip={skip}
      method="Visa •••• 7618"
      charges={["2027-02-14", "2027-03-14", "2027-04-14"].map((date) => ({ id: date, date, label: "Workshop monthly", amount: 3200 }))}
      onPause={(v) => set(v.skip.length)}
    />
  );
}
