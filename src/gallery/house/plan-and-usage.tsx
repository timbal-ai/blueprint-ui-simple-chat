import { useState } from "react";
import { PlanAndUsage } from "@/house/money/plan-and-usage";
import type { Cycle } from "@/house/money/change-plan";
import { Dialog } from "@/house/controls/dialog";
import { Checkbox } from "@/stacks/ui/checkbox";
import { save } from "@/house/confirm/save";
const files = ["Source footage", "Sound library", "Renders", "Photographs", "Briefs", "Archives", "Bin"].map((label, i) => ({
  id: label,
  label,
  gb: [146, 62, 47, 21, 12, 8, 5][i],
}));
export default function Sample() {
  const [v, set] = useState<{ cycle: Cycle; seats: number }>({ cycle: "monthly", seats: 14 }),
    [open, show] = useState(false),
    [archived, archive] = useState<string[]>([]),
    [draft, select] = useState<string[]>([]);
  return (
    <>
      <PlanAndUsage
        label="Workshop · North Pier"
        renewal="2027-02-01"
        seats={{ limit: v.seats, used: 11, invited: 3 }}
        billing={{
          period: { start: "2027-01-01", days: 31, elapsed: 18 },
          cycle: v.cycle,
          monthly: 1600,
          annual: 15600,
          method: "Visa •••• 7618",
          email: "office@northpier.example",
          onSave: set,
        }}
        usage={[
          {
            id: "a",
            label: "Render time",
            used: 3280,
            limit: 4000,
            unit: "min",
            depleted: "2027-01-23",
            parts: ["Film", "Audio", "Print"].map((label, i) => ({ id: label, label, amount: [1800, 980, 500][i] })),
          },
          {
            id: "b",
            label: "Transcription",
            used: 8270,
            limit: 24000,
            unit: "min",
            parts: ["Field", "Studio", "Remote"].map((label, i) => ({ id: label, label, amount: [4100, 2570, 1600][i] })),
          },
        ]}
        storage={files.filter((x) => !archived.includes(x.id))}
        capacity={420}
        onManage={() => {
          select(archived);
          show(true);
        }}
      />
      <Dialog
        title="Move collections to offline storage"
        open={open}
        onOpenChange={show}
        confirmLabel="Apply"
        onConfirm={async () => {
          await save({ send: async () => archive(draft), undo: async () => archive(archived), done: "Storage updated" });
        }}
      >
        <div className="space-y-3">
          {files.map((x) => (
            <Checkbox
              key={x.id}
              label={`${x.label} · ${x.gb} GB`}
              checked={draft.includes(x.id)}
              onCheckedChange={(v) => select(v ? [...draft, x.id] : draft.filter((k) => k !== x.id))}
            />
          ))}
        </div>
      </Dialog>
    </>
  );
}
