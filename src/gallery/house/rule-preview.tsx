import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { num } from "@/house/format";
import { RulePreview, type Retention } from "@/house/reliability/rule-preview";

const events = ["evt-731", "evt-820", "evt-731", "evt-913", "evt-820"].map((key,i) => ({
  key, id: String(i), at: `2026-12-15T10:0${i}Z`,
}));
const stamps = ["12/07/2026 11:23", "11/18/2026 07:18", "02/29/2024", "02/30/2026", "05/04/2026 24:36", "2026-08-10"].map((raw,i) => ({ raw, id: String(i) }));

export default function PreviewSample() {
  const [rows, set] = useState(stamps);
  const [enabled, enable] = useState<Retention>();
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      {enabled ? <p className="text-body text-ink">Order events · keeping the {enabled} arrival</p> :
        <RulePreview label="Order events" kind="events" events={events} onEnable={enable} />}
      <RulePreview label="Dispatch timestamps" kind="dates" rows={rows} onImport={valid => {
        set(rows.filter(row => !valid.some(item => item.id === row.id)));
        toast.success(`${num(valid.length)} rows imported`);
      }} />
    </div>
  );
}
