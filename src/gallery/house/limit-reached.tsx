import { useState } from "react";
import { LimitReached } from "@/house/access/limit-reached";
import { Button } from "@/stacks/ui/button";

export default function LimitSample() {
  const [review, setReview] = useState("");
  if (review)
    return (
      <div className="mx-auto grid max-w-xl gap-3">
        <p>{review}</p>
        <Button variant="outline" onClick={() => setReview("")}>
          Back to usage
        </Button>
      </div>
    );
  return (
    <LimitReached
      blocked="Studio has used its monthly allowance. Add exports now or wait for the next cycle."
      recovery={{
        title: "Report exports paused",
        payment: "Studio card · 6117",
        queued: ["Warehouse rollup · 7 files", "Monday reconciliation · 2 files", "Audit extracts · 3 files"],
        usage: [
          { label: "Scheduled", value: 278 },
          { label: "Manual", value: 143 },
          { label: "Reporting API", value: 79 },
        ],
        daily: [18, 32, 28, 29, 13, 45, 56, 21, 18, 25, 27, 36, 13, 35, 42, 28, 34],
        days: 31,
        renewal: "Renews on the first of next month",
        onPurchase: (id, n) => setReview(`${id} · ${n} exports added in this preview. The queue is running.`),
      }}
      limits={[
        { id: "exports", label: "Exports", used: 500, maximum: 500 },
        { id: "staff", label: "Seats", used: 9, maximum: 12 },
        { id: "files", label: "Storage (GB)", used: 8, maximum: 40 },
      ]}
      choices={[
        {
          id: "Boost",
          label: "Add exports",
          packs: [
            { units: 400, cents: 3200, detail: "Covers the rest of the month at this rate" },
            { units: 200, cents: 1600, detail: "About one week of exports" },
            { units: 100, cents: 800, detail: "About three days of exports" },
          ],
          onOpen: () => setReview("Export options"),
        },
        {
          id: "Agency",
          label: "Switch to Agency",
          detail: "2,000 exports each month · $120 at renewal",
          packs: [{ units: 1500, cents: 4800 }],
          onOpen: () => setReview("Agency · 2,000 exports per month."),
        },
        {
          id: "later",
          label: "Keep the queue paused",
          detail: "Resume in two weeks",
          onOpen: () => setReview("Your scheduled reports resume on the first day of next month."),
        },
      ]}
    />
  );
}
