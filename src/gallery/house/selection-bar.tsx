import { useRef, useState } from "react";
import { toast } from "@/house/controls/toast";
import { SelectionBar } from "@/house/menu/selection-bar";
import { Checkbox } from "@/stacks/ui/checkbox";

const reports = ["Bay occupancy", "Pending collections", "Driver hours", "Returns by carrier"];

export default function Sample() {
  const [selected, setSelected] = useState(reports.slice(0, 2));
  const [pinned, setPinned] = useState<string[]>([]);
  const list = useRef<HTMLDivElement>(null);
  return <div className="mx-auto w-full max-w-sm space-y-4">
    <div ref={list} tabIndex={-1} className="grid gap-3">
      {reports.map(report => <Checkbox key={report} label={pinned.includes(report) ? `${report} · Pinned` : report}
        checked={selected.includes(report)} onCheckedChange={checked => setSelected(checked ? [...selected, report] : selected.filter(r => r !== report))} />)}
    </div>
    <SelectionBar count={selected.length} total={reports.length} returnTo={list} onSelectAll={() => setSelected(reports)} onClear={() => setSelected([])}
      actions={[{ id: "pin", label: selected.every(id => pinned.includes(id)) ? "Unpin" : "Pin", onSelect: () => {
        const remove = selected.every(id => pinned.includes(id));
        setPinned(remove ? pinned.filter(id => !selected.includes(id)) : [...new Set([...pinned, ...selected])]);
        setSelected([]);
        toast.success(remove ? "Reports unpinned" : "Reports pinned", { id: "reports", action: { label: "Undo", onClick: () => setPinned(pinned) } });
      } }]} />
  </div>;
}
