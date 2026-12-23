import { useState } from "react";
import { SheetEditor, type PlanRow } from "@/house/planning/sheet-editor";

export default function SheetEditorSample() {
  const [rows, setRows] = useState<PlanRow[]>([
    { id: "a", label: "Research", values: [16, 12, 8, 4, 0] },
    { id: "b", label: "Design", values: [8, 18, 24, 16, 8] },
    { id: "c", label: "Build", values: [4, 12, 32, 32, 16] },
    { id: "d", label: "Testing", values: [0, 4, 8, 12, 24] },
    { id: "e", label: "Training", values: [0, 0, 4, 8, 8] },
  ]);
  return <SheetEditor label="Studio hours" rows={rows} columns={["Week 1","Week 2","Week 3","Week 4","Week 5"]} onSave={setRows} />;
}
