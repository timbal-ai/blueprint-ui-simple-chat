import { useState } from "react";
import { OrderDetail } from "@/house/stock/order-detail";
import "@/styles/pier-receipt.css";
import { addDays, today, dayMonth, dateTime, minorCurrency } from "@/house/format";
import { PierOrders } from "./pier-orders";

export default function DetailSample() {
  const [rows, set] = useState(() => {
    const orders = PierOrders().rows.slice(0, 5);
    const holdUntil = addDays(today(), 7);
    const holdWords = dayMonth(holdUntil);
    orders[1].note = {
      action: "hold",
      active: false,
      holdUntil,
      holdWords,
      text: `The studio is closed this week. Could you wait until ${holdWords} to send the prints?`,
    };
    return orders;
  });
  const [slip, print] = useState(rows[0]);
  return (
    <>
      <OrderDetail
        rows={rows}
        onPrint={(row) => {
          print(row);
          requestAnimationFrame(() => window.print());
        }}
        onChange={({ id, action, active, holdUntil }) => {
          const now = new Date().toISOString();
          const title = {
            email: "Dispatched with email",
            refund: "Refund issued",
            label: "Label prepared",
            gift: "Gift receipt",
            hold: holdUntil ? `On hold until ${dayMonth(holdUntil)}` : "Shipment paused",
            ship: "Dispatched",
          }[action];
          set((list) =>
            list.map((row) =>
              row.id !== id
                ? row
                : {
                    ...row,
                    refunded: action === "refund" || row.refunded,
                    held: action === "hold" ? active : row.held,
                    stage: action === "ship" || action === "email" ? 2 : row.stage,
                    labelReady: action === "label" ? active : row.labelReady,
                    note: row.note?.action === action ? { ...row.note, active } : row.note,
                    events: [
                      {
                        id: now,
                        kind: action === "refund" ? "payment" : action === "gift" ? "note" : "delivery",
                        title: active ? title : `Reversed · ${title}`,
                        time: dateTime(now),
                        location: row.origin,
                      },
                      ...row.events,
                    ],
                  },
            ),
          );
        }}
      />
      <section className="hidden" data-pier-slip="">
        <h2>Pier Studio · {slip.id}</h2>
        <p>
          {slip.customer} · {slip.address}
        </p>
        {slip.items.map((i) => (
          <p key={i.id}>
            {i.label} × {i.quantity}{" "}
            {slip.note?.action === "gift" && slip.note.active ? null : minorCurrency().format(i.price * i.quantity)}
          </p>
        ))}
      </section>
    </>
  );
}
