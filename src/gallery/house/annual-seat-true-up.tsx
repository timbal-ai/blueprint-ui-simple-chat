import { useState } from "react";
import { AnnualSeatTrueUp } from "@/house/money/annual-seat-true-up";
export default function Sample() {
  const [commitment, set] = useState(16),
    [removed, remove] = useState<string[]>([]);
  const members = Array.from({ length: 20 }, (_, i) => ({
    id: String(i),
    label: ["Ira Neal", "Alex Rey", "Paz Río", "Leo Qin"][i] ?? `Member ${i}`,
    ending: i < 4,
    detail: i === 0 ? "Contractor" : "Seasonal placement",
    endDate: `2027-02-${24 + (i % 4)}`,
  }));
  return (
    <AnnualSeatTrueUp
      label="Workshop annual · June 2026 – May 2027"
      countDate="2027-03-01"
      review
      members={members.filter((m) => !removed.includes(m.id))}
      commitment={commitment}
      months={3}
      monthlyPrice={1600}
      onCharge={({ extra, excluded }) => {
        set(commitment + extra);
        remove(excluded ?? []);
      }}
    />
  );
}
