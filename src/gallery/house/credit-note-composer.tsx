import { useState } from "react";

import { CreditNoteComposer } from "@/house/money/credit-note-composer";
export default function CreditNoteComposerSample() {
  const [lines, set] = useState([
    { id: "1", label: "Prints", billed: 6, unitPrice: 2725 },
    { id: "2", label: "Frames", billed: 2, unitPrice: 1299 },
  ]);
  return (
    <CreditNoteComposer
      className="mx-auto w-full max-w-md"
      label="Credit · INV-384"
      lines={lines}
      open={lines.reduce((sum, r) => sum + r.unitPrice * r.billed, 0)}
      onIssue={({ id, units }) => set(lines.map((r) => (r.id === id ? { ...r, billed: r.billed - units } : r)).filter((r) => r.billed))}
    />
  );
}
