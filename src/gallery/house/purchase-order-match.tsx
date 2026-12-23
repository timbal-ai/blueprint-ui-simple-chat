import { useState } from "react";

import { PurchaseOrderMatch } from "@/house/money/purchase-order-match";
export default function PurchaseOrderMatchSample() {
  const [released, set] = useState(0);
  return (
    <PurchaseOrderMatch
      previewMissing
      documents={["PO-471 · Aug 9", "DN-390 · Aug 18 · Bay B", "INV-108 · Aug 20 · Due Sep 19"]}
      label={released ? `${released} units released · Marlin Forge` : "Reconcile order · Marlin Forge"}
      line={{
        id: "BF-61",
        label: "Brass fittings",
        ordered: 100 - released,
        received: 76 - released,
        billed: 100 - released,
        unitPrice: 835,
      }}
      onRelease={({ units }) => set(released + units)}
    />
  );
}
