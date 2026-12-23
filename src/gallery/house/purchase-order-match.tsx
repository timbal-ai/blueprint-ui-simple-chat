import { useState } from "react";

import { PurchaseOrderMatch } from "@/house/money/purchase-order-match";
export default function PurchaseOrderMatchSample() {
  const [released, set] = useState(0);
  return (
    <PurchaseOrderMatch
      className="mx-auto w-full max-w-xl"
      label="PO-471 · INV-108"
      line={{ id: "1", label: "Brass fittings", ordered: 100 - released, received: 76 - released, billed: 100 - released, unitPrice: 835 }}
      onRelease={({ units }) => set(released + units)}
    />
  );
}
