import { useState } from "react";
import { CheckboxTree } from "@/house/controls/checkbox-tree";

export default function CheckboxTreeSample() {
  const [value, set] = useState(["stock", "read", "edit"]);
  return (
    <div className="mx-auto w-full max-w-sm">
      <CheckboxTree label="Warehouse access" value={value} onChange={set} defaultCollapsed={["reports"]}
      nodes={[
        { id: "orders", label: "Orders", children: [
          { id: "read", label: "View orders" }, { id: "edit", label: "Edit delivery details" }, { id: "cancel", label: "Cancel orders" },
        ] },
        { id: "inventory", label: "Inventory", children: [
          { id: "stock", label: "View stock" }, { id: "count", label: "Adjust counts" },
        ] },
        { id: "reports", label: "Reports", children: [
          { id: "view", label: "View reports" }, { id: "export", label: "Export reports" },
        ] },
      ]} />
    </div>
  );
}
