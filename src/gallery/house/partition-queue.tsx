import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { addDays, num } from "@/house/format";
import { PartitionQueue, type InventoryDay } from "@/house/reliability/partition-queue";

const min = "2026-11-02";
const days: InventoryDay[] = Array.from({ length: 14 }, (_, i) => ({
  date: addDays(min, i),
  state: i === 13 ? "loading" : [0, 2, 4, 5, 8].includes(i) ? "gaps" : "ready",
  rows: 14567 + i * 218,
}));
export default function QueueSample() {
  const [inventory, set] = useState(days);
  return (
    <PartitionQueue
      label="Backfill plan"
      note="traffic.daily_views · by visit date from landing.page_hits"
      inventory={inventory}
      minutesPerJob={8}
      missing={inventory.filter((day) => day.state === "gaps").map((day) => day.date)}
      bounds={{ min, max: addDays(min, 13) }}
      initial={{ from: min, to: addDays(min, 6) }}
      onReset={() => set(days)}
      onQueue={(jobs) => {
        set(inventory.map((day) => (jobs.includes(day.date) ? { ...day, state: "queued" } : day)));
        toast.success(`${num(jobs.length)} partitions queued`);
      }}
    />
  );
}
