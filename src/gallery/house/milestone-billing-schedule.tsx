import { useState } from "react";
import { MilestoneBillingSchedule } from "@/house/money/milestone-billing-schedule";
export default function Sample() {
  const [rows, set] = useState([
    { id: "a", label: "Site visit", detail: "Floor plan and lighting survey", date: "2027-03-22", basisPoints: 4500 },
    { id: "b", label: "Scale model", detail: "Fabrication and review", date: "2027-04-09", basisPoints: 3500 },
    { id: "c", label: "Installation", detail: "Assembly and safety checks", date: "2027-05-08", basisPoints: 2000 },
  ]);
  return (
    <MilestoneBillingSchedule
      label="Exhibition design · Signed 18 Feb 2027"
      fee={1450001}
      saved
      milestones={rows}
      onSave={(v) => set(rows.map((r, i) => ({ ...r, basisPoints: v[i].basisPoints })))}
    />
  );
}
