import { useState } from "react";
import { ShipmentTracking } from "@/house/stock/shipment-tracking";
import { PierOrders } from "./pier-orders";

export default function ShipmentSample() {
  const [{ rows, carriers }] = useState(PierOrders);
  const [rules, set] = useState({ carrier: carriers[0], free: true, notify: true });
  return (
    <ShipmentTracking
      rows={rows}
      carriers={carriers}
      rules={rules}
      onChange={set}
      scope="New shipments from Pier Studio"
      threshold="Orders of $90 or more · $6.50 otherwise"
    />
  );
}
