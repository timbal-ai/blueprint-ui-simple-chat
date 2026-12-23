import { useState } from "react";

import { AnnualSeatTrueUp } from "@/house/money/annual-seat-true-up";
export default function AnnualSeatTrueUpSample() {
  const [commitment, set] = useState(5);
  return (
    <AnnualSeatTrueUp
      className="mx-auto w-full max-w-md"
      label="Studio · Annual seats"
      commitment={commitment}
      months={4}
      monthlyPrice={1799}
      members={["Ara", "Jon", "Sam", "Mel", "Ari", "May", "Pia", "Luz", "Miro"].map((label, i) => ({ id: label, label, ending: i >= 7 }))}
      onCharge={({ extra }) => set(commitment + extra)}
    />
  );
}
