import { StudioPrint } from "./commerce-art";
import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { addDays, today } from "@/house/format";
import { PreorderDeposit } from "@/house/stock/preorder-deposit";

export default function PreorderSample() {
  const [stock, setStock] = useState(4);
  return (
    <PreorderDeposit
      className="max-w-none"
      image={<StudioPrint />}
      edition={180}
      label="Studio print · No. 12"
      subtitle="Pier Studio · Signed lithograph"
      terms="Refundable until release · Balance charged to the same card"
      price={24995}
      stock={stock}
      percentages={[20, 50, 100]}
      release={addDays(today(), 60)}
      onReserve={({ quantity }) => {
        setStock(stock - quantity);
        toast.success(`Reserved: ${quantity}`);
      }}
    />
  );
}
