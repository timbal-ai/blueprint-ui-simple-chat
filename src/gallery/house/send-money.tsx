import { useState } from "react";
import { minorCurrency } from "@/house/format";
import { toast } from "@/house/controls/toast";
import { SendMoney } from "@/house/money/send-money";
export default function SendMoneySample() {
  const [sources, set] = useState([
    { id: "a", label: "Everyday • 5123", amount: 128550 },
    { id: "b", label: "Reserve • 2681", amount: 21575 },
  ]);
  return (
    <SendMoney
      className="mx-auto w-full max-w-md"
      label="Transfer"
      recipients={[
        { id: "1", label: "Ari Vidal" },
        { id: "2", label: "Lena Mar" },
      ]}
      sources={sources}
      onSend={({ source, amount }) => {
        set(sources.map((r) => (r.id === source ? { ...r, amount: r.amount - amount } : r)));
        toast.success(minorCurrency().format(amount) + " sent");
      }}
    />
  );
}
