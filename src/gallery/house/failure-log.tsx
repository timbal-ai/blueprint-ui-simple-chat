import { today } from "@/house/format";
import { FailureLog } from "@/house/usage/failure-log";

import { type Outcome } from "@/house/usage/failure-log";
const entries: Outcome[] = Array.from({ length: 86 }, (_, i) => {
  const row = {
    id: `job_${(983741 - i * 713).toString(36)}`,
    label: ["Parcel routing", "Daily digest", "Inbox triage", "Quote checker"][i % 4],
    at: `${today()}T${String(15 - Math.floor(i / 12)).padStart(2, "0")}:${String(59 - (i % 12) * 5).padStart(2, "0")}:00`,
    steps: 3 + (i % 13),
    durationMs: 12000 + ((i * 13400) % 107000),
    cost: 6 + ((i * 17) % 53),
  };
  return i % 5 === 0
    ? { ...row, failed: true, reason: i % 20 === 0 ? "Missing postal code" : i % 15 === 0 ? "Queue full" : "Directory timed out" }
    : { ...row, failed: false };
});
export default function Sample() {
  return <FailureLog label="Today’s executions" subject="Agent" entries={entries} />;
}
