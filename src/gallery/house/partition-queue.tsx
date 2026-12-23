import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { addDays, num, today } from "@/house/format";
import { PartitionQueue } from "@/house/reliability/partition-queue";

const max = addDays(today(), -1);
export default function QueueSample() {
  const [missing, set] = useState([0,2,3,6,11,14,18,25].map(offset => addDays(max, -offset)));
  return (
    <PartitionQueue label="Backfill · page views" className="mx-auto w-full max-w-md" missing={missing}
      bounds={{ min: addDays(max, -30), max }} initial={{ from: addDays(max, -6), to: max }}
      onQueue={jobs => {
        set(missing.filter(date => !jobs.includes(date)));
        toast.success(`${num(jobs.length)} partitions queued`);
      }} />
  );
}
