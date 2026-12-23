import { useState } from "react";
import { addDays, today } from "@/house/format";

import { InstallmentRescheduler } from "@/house/money/installment-rescheduler";
export default function InstallmentReschedulerSample() {
  const [rows, set] = useState(
    [-28, 2, 32, 62].map((n, i) => ({ id: String(i), label: "Payment " + (i + 1), date: addDays(today(), n), amount: 17995, paid: i === 0 })),
  );
  return (
    <InstallmentRescheduler
      className="mx-auto w-full max-w-xl"
      label="Equipment finance"
      rows={rows}
      onMove={({ id, date }) => set(rows.map((r) => (r.id === id ? { ...r, date } : r)))}
    />
  );
}
