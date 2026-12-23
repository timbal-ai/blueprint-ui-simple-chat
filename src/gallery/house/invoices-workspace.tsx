import { useState } from "react";
import { today, addDays } from "@/house/format";
import { InvoicesWorkspace, type Receivable } from "@/house/money/invoices-workspace";
const names = [
  "Pia Orso",
  "Evan Pike",
  "Ella Flores",
  "Vic Han",
  "Toni Fay",
  "Noa Silva",
  "Lars Poulsen",
  "Ada Sanz",
  "Louis Bay",
  "Cam Stone",
  "Alex Muro",
  "Ari Vale",
];
export default function Sample() {
  const [rows, set] = useState<Receivable[]>(() =>
    names.map((customer, i) => {
      const id = `T-${828 - i}`,
        due = addDays(today(), 12 - i * 2);
      return {
        id,
        customer,
        account: ["Editions", "Posters", "Stationery"][i % 3],
        address: ["Bristol", "Cardiff", "Bath"][i % 3],
        due,
        state: i === 0 ? "draft" : i > 8 ? "paid" : "sent",
        link: `https://pay.example.org/${id}`,
        lines: [
          { id: "1", label: "Press time", quantity: i + 3, amount: (i + 3) * 23700 },
          { id: "2", label: "Proof set", quantity: 2, amount: 8750 },
        ],
        history: [
          ...(i > 8 ? [{ label: "Payment received", date: addDays(due, -1) }] : []),
          ...(i
            ? [
                { label: `Opened by ${customer}`, date: addDays(due, -13) },
                { label: "Email delivered", date: addDays(due, -15) },
              ]
            : []),
          { label: "Prepared by Alba", date: addDays(due, -16) },
        ],
      };
    }),
  );
  return (
    <InvoicesWorkspace
      label="Print invoices"
      initialId="T-827"
      rows={rows}
      previous={{ paid: 751000, late: 612000 }}
      onAction={({ action, ids }) =>
        set((old) =>
          old.map((r) =>
            ids.includes(r.id)
              ? {
                  ...r,
                  state: action === "pay" ? "paid" : "sent",
                  history: [
                    { label: { send: "Email delivered", remind: "Follow-up delivered", pay: "Payment recorded" }[action], date: today() },
                    ...r.history,
                  ],
                }
              : r,
          ),
        )
      }
    />
  );
}
