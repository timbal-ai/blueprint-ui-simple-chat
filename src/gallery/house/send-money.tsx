import { useState } from "react";
import { addDays, today, dayMonth, minorCurrency } from "@/house/format";
import { toast } from "@/house/controls/toast";
import { SendMoney } from "@/house/money/send-money";
const recipients = ["Ari Vidal", "Lena Mar", "Freya Soto", "Dani Ros", "Luz Pardo", "Sam Val", "Eli Cao", "Sylvia Rey", "Ana Ott"].map(
  (label, i) => ({ label, id: String(i), detail: `@${label.toLowerCase().replace(" ", ".")}` }),
);
export default function Sample() {
  const [sources, set] = useState([
    { id: "a", label: "Everyday • 5123", amount: 128550, arrival: dayMonth(addDays(today(), 3)) },
    { id: "b", label: "Reserve • 2681", amount: 21575, arrival: dayMonth(addDays(today(), 2)) },
    { id: "c", label: "Credit • 0812", amount: 208750, feeBps: 275, arrival: "Immediate" },
    { id: "d", label: "Debit • 8570", amount: 95000, arrival: "Immediate" },
  ]);
  const [recent, log] = useState(
    [2210, -8170, -72500].map((amount, i) => ({
      id: String(i),
      label: recipients[i + 1].label,
      amount,
      date: addDays(today(), -i - 1),
      note: ["Lunch", "Rail pass", "Lease"][i],
    })),
  );
  return (
    <SendMoney
      label="New transfer"
      recipients={recipients}
      sources={sources}
      recent={recent}
      onSend={({ source, amount, recipient, fee = 0, note }) => {
        set((old) => old.map((r) => (r.id === source ? { ...r, amount: r.amount - amount - fee } : r)));
        log([
          {
            id: String(recent.length),
            amount: -amount,
            label: recipients[Number(recipient)].label,
            date: today(),
            note: note || "Transfer",
          },
          ...recent,
        ]);
        toast.success(`${minorCurrency().format(amount)} sent`);
      }}
    />
  );
}
