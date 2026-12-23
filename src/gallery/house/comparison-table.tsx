import { useState } from "react";
import { ComparisonTable } from "@/house/list/comparison-table";
import { Button } from "@/stacks/ui/button";

export default function Sample() {
  const [chosen, setChosen] = useState("Studio");
  return (
    <ComparisonTable
      label="Print memberships"
      initialPlan="Studio"
      plans={["Desk", "Studio", "Workshop"].map((name, i) => ({
        id: name,
        name,
        price: [900, 2400, 5900][i],
        period: "per month",
        action: (
          <Button
            variant={chosen === name ? "primary" : "secondary"}
            size="sm"
            aria-pressed={chosen === name}
            onClick={() => setChosen(name)}
          >
            {chosen === name ? "Selected" : "Select"}
          </Button>
        ),
      }))}
      groups={[
        {
          title: "Print allowance",
          features: [
            { label: "Colour pages", values: { Desk: "30", Studio: "150", Workshop: "500" } },
            { label: "Paper size", values: { Desk: "A4", Studio: "A3", Workshop: "A2" } },
            { label: "Proof copies", values: { Desk: false, Studio: true, Workshop: true } },
          ],
        },
        {
          title: "Studio access",
          features: [
            { label: "Members", values: { Desk: "1", Studio: "4", Workshop: "12" } },
            { label: "Weekend access", values: { Desk: false, Studio: true, Workshop: true } },
            { label: "Private locker", values: { Desk: false, Studio: false, Workshop: true } },
          ],
        },
      ]}
    />
  );
}
