import { useState } from "react";
import { BudgetPace } from "@/house/usage/budget-pace";

export default function Sample() {
  const [limit, set] = useState(250000);
  return (
    <BudgetPace
      label="Model spend · This month"
      className="mx-auto max-w-xl"
      spent={184520}
      volume={81020000}
      unitLabel="Tokens"
      elapsed={21}
      days={31}
      limit={limit}
      onSave={set}
    />
  );
}
