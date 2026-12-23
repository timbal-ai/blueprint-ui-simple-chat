import { useState } from "react";
import { LimitReached } from "@/house/access/limit-reached";
import { Button } from "@/stacks/ui/button";

export default function LimitSample() {
  const [review, setReview] = useState("");
  if (review) return <div className="mx-auto grid max-w-xl gap-3">
    <p>{review}</p><Button variant="outline" onClick={() => setReview("")}>Back to usage</Button>
  </div>;
  return <LimitReached blocked="Scheduled reports paused. This month’s export allowance is spent."
    limits={[
      { id: "exports", label: "Exports", used: 500, maximum: 500 },
      { id: "staff", label: "Seats", used: 9, maximum: 12 },
      { id: "files", label: "Storage (GB)", used: 8, maximum: 40 },
    ]} choices={[
      { id: "upgrade", label: "Compare plans", onOpen: () => setReview("Studio · 500 exports per month. Agency · 2,000 exports per month.") },
      { id: "later", label: "Check renewal", onOpen: () => setReview("Your scheduled reports resume on the first day of next month.") },
    ]} />;
}
