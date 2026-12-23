import { useState } from "react";
import { SheetEditor, type PlanRow } from "@/house/planning/sheet-editor";

export default function SheetEditorSample() {
  const [version, setVersion] = useState(3);
  const [rows, setRows] = useState<PlanRow[]>([
    { id: "r", label: "Research", detail: "6 people · Jo", prior: 780, values: [210, 190, 215, 220] },
    { id: "d", label: "Design", detail: "8 people · May", prior: 930, values: [238, 255, 262, 242] },
    { id: "p", label: "Prepress", detail: "4 people · Fran", prior: 580, values: [126, 138, 142, 154] },
    { id: "i", label: "Printing", detail: "16 people · Nina", prior: 1920, values: [492, 540, 495, 582] },
    { id: "b", label: "Binding", detail: "9 people · Max", prior: 1120, values: [295, 305, 320, 285] },
    { id: "s", label: "Shipping", detail: "5 people · Bo", prior: 608, values: [169, 154, 182, 175] },
    { id: "a", label: "Accounts", detail: "3 people · Ari", prior: 450, values: [116, 102, 121, 138] },
    { id: "q", label: "Quality", detail: "2 people · Rae", prior: 330, values: [85, 91, 88, 96] },
  ]);
  const initial = rows.map((x, i) => x.values.map((v, j) => String(v + (i === 3 && j > 1 ? 25 : i === 5 && j === 2 ? 41 : 0))));
  return (
    <SheetEditor
      label="Studio operating budget"
      rows={rows}
      columns={["Q1", "Q2", "Q3", "Q4"]}
      plan={{
        cap: 7460,
        description: "Annual forecast · thousands of euros",
        version,
        savedBy: version === 3 ? "Jo Vale · Tuesday" : "Rae Chen · Just now",
        initial,
        selected: ["d", "p"],
      }}
      onSave={(next) => {
        setRows(next);
        setVersion((v) => v + 1);
      }}
    />
  );
}
