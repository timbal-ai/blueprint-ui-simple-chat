import { useState } from "react";
import { BudgetPace } from "@/house/usage/budget-pace";

export default function Sample() {
  const [limit, set] = useState(2500000);
  return (
    <BudgetPace
      label="Model spend · This month"
      note="December 1–21"
      currency="USD"
      spent={1845200}
      volume={810200000}
      unitLabel="Tokens"
      elapsed={21}
      days={31}
      limit={limit}
      onSave={set}
    />
  );
}
