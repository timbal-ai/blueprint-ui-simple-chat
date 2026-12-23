import { useState } from "react";
import { addDays, today } from "@/house/format";

import { InstallmentRescheduler } from "@/house/money/installment-rescheduler";
export default function InstallmentReschedulerSample() {
  const [rows, set] = useState(
    [-24, 6, 37].map((n, i) => ({
      id: String(i),
      label: "Payment " + (i + 1),
      date: addDays(today(), n),
      amount: 17995,
      paid: i === 0,
      method: "Debit • 1987",
    })),
  );
  return (
    <InstallmentRescheduler
      label="Equipment finance · Uma Serra · EQ-091"
      rows={rows}
      onMove={({ id, date }) => set(rows.map((r) => (r.id === id ? { ...r, date } : r)))}
    />
  );
}
