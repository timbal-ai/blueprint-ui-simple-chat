import { useState } from "react";
import { ChangePlan, type Cycle } from "@/house/money/change-plan";
export default function Sample() {
  const [current, set] = useState<{ id: string; cycle: Cycle }>({ id: "Workshop", cycle: "monthly" });
  const labels = ["Desk", "Workshop", "Network"],
    prices = [0, 1600, 2800],
    credit = current.cycle === "monthly" ? Math.round((prices[labels.indexOf(current.id)] * 14 * 13) / 31) : 0;
  return (
    <ChangePlan
      label="Subscription options"
      current={current}
      onChange={({ id, cycle }) => set({ id, cycle })}
      seats={14}
      period={{ start: "2027-01-01", days: 31, elapsed: 18 }}
      renewal="2027-02-01"
      method="Visa •••• 7618 · office@northpier.example"
      comparison={[
        "Licences",
        "Render minutes",
        "Transcription",
        "Storage",
        "File history",
        "Single sign-on",
        "Activity export",
        "Service",
      ].map((label, i) => ({ label, detail: ["11 assigned", "3,280 used", "8,270 min", "301 GB"][i] }))}
      plans={labels.map((label, i) => ({
        id: label,
        label,
        detail: ["Individual", "Small crews", "Multiple sites"][i],
        monthly: {
          price: prices[i],
          today: credit ? Math.max(0, Math.round((prices[i] * 14 * 13) / 31) - credit) : 0,
          credit: credit && prices[i] > prices[labels.indexOf(current.id)] ? credit : 0,
        },
        annual: { price: [0, 15600, 27600][i], today: 0 },
        gains: i > labels.indexOf(current.id) ? (i === 2 ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 3, 4, 7]) : [],
        blocked: i === 0 ? ["Licences", "Storage", "Render minutes", "Transcription"] : [],
        features: [
          ["2", "250", "800 min", "8 GB", "10 days", "—", "—", "Forum"],
          ["30", "4,000", "24,000 min", "420 GB", "60 days", "—", "—", "Next day"],
          ["200", "18,000", "90,000 min", "3 TB", "Forever", "✓", "✓", "2 hours"],
        ][i],
      }))}
    />
  );
}
