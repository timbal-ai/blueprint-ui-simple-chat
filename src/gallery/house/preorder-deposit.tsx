import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { addDays, today } from "@/house/format";
import { PreorderDeposit } from "@/house/stock/preorder-deposit";

export default function PreorderSample() {
  const [stock, setStock] = useState(4);
  return <PreorderDeposit className="max-w-lg" label="Studio lamp · No. 12" price={24995} stock={stock}
    percentages={[10, 25, 50]} release={addDays(today(), 60)} onReserve={({ quantity }) => {
      setStock(stock - quantity);
      toast.success(`Reserved: ${quantity}`);
    }} />;
}
