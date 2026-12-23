import { useState } from "react";
import { CreditNoteComposer } from "@/house/money/credit-note-composer";
export default function Sample() {
  const [lines, set] = useState([
      { id: "1", label: "Workshop access", billed: 8, unitPrice: 1600 },
      { id: "2", label: "Archive extension", billed: 2, unitPrice: 900 },
    ]),
    [notes, save] = useState<string[]>([]);
  return (
    <>
      <CreditNoteComposer
        label="Credit adjustment · North Pier"
        invoice="NP-289"
        note={`CR-${681 + notes.length}`}
        due="2027-01-29"
        lines={lines}
        open={lines.reduce((v, x) => v + x.billed * x.unitPrice, 0)}
        reasons={[
          { id: "cancel", label: "Membership ended" },
          { id: "duplicate", label: "Duplicate charge" },
        ]}
        onIssue={({ id, units, reason }) => {
          set(lines.map((x) => (x.id === id ? { ...x, billed: x.billed - units } : x)).filter((x) => x.billed));
          save([...notes, `CR-${681 + notes.length} · ${reason} · ${units} × ${lines.find((x) => x.id === id)?.label}`]);
        }}
      />
      {notes.map((n) => (
        <p key={n} className="mt-3 text-body">
          {n}
        </p>
      ))}
    </>
  );
}
