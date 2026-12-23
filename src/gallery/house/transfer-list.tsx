import { useState } from "react";
import { TransferList } from "@/house/controls/transfer-list";

export default function TransferListSample() {
  const [value, set] = useState(["name", "owner", "renewal"]);
  return (
    <div className="mx-auto w-full max-w-3xl">
      <TransferList labels={["Available fields", "Export fields"]} value={value} onChange={set}
      items={[
        { id: "name", label: "Account", description: "Company name" },
        { id: "owner", label: "Owner", description: "Team member" },
        { id: "renewal", label: "Renewal", description: "Date" },
        { id: "region", label: "Region", description: "Territory" },
        { id: "email", label: "Billing email", description: "Contact" },
        { id: "balance", label: "Balance", description: "Currency" },
        { id: "seats", label: "Seats", description: "Number" },
      ]} />
    </div>
  );
}
