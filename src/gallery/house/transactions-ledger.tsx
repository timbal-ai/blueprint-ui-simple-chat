import { useState } from "react";
import { dayMonthYear, addDays, today, minorCurrency } from "@/house/format";
import { Dialog } from "@/house/controls/dialog";
import { Button } from "@/stacks/ui/button";
import { TransactionsLedger, type Movement } from "@/house/money/transactions-ledger";
const entries: [string, string, number, Movement["state"]][] = [
  ["Copper Paper", "Workshop stock", -13448, "pending"],
  ["Topaz Rail", "Offsite travel", -7720, "pending"],
  ["Olin Distribution", "Royalties", 913530, "settled"],
  ["Marta Imaging", "New scanner", -278099, "pending"],
  ["Pollen Press", "Business cards", -6890, "settled"],
  ["Studio North", "Rent", -269500, "settled"],
  ["Loop Cafe", "Team lunch", -8407, "settled"],
  ["Dogwood", "Supplies", -27089, "declined"],
  ["Lyric Studio", "Design fee", 345500, "settled"],
  ["Grove Tech", "Cloud space", -5678, "pending"],
  ["Fresco", "Pigments", -18243, "settled"],
  ["Tilia Freight", "Courier", -2234, "settled"],
];
const rows: Movement[] = entries.map(([label, details, amount, state], i) => ({
  id: `CP-${7352 - i}`,
  label,
  details,
  amount,
  state,
  date: addDays(today(), -Math.floor(i / 4)),
  time: `${16 - (i % 4)}:24`,
  account: ["Debit", "Reserve", "Checking", "Travel"][i % 4],
  ...(!i
    ? {
        items: [
          { id: "a", label: "Matte stock × 4", amount: 8050 },
          { id: "b", label: "Tracing rolls × 2", amount: 3900 },
        ],
        tax: 998,
        shipping: 500,
        steps: ["Accepted", "Dispatched", "Arrival"].map((label, i) => ({ label, date: addDays(today(), i), done: !i })),
      }
    : {}),
}));
export default function Sample() {
  const [receipt, set] = useState<Movement>(),
    [track, select] = useState<Movement>();
  const row = receipt ?? track;
  return (
    <>
      <TransactionsLedger label="Studio ledger" rows={rows} onTrack={select} onReceipt={set} />
      {row && (
        <Dialog
          open
          title={`${row.label} · ${row.id}`}
          onOpenChange={() => {
            set(undefined);
            select(undefined);
          }}
          footer={
            receipt ? (
              <Button variant="primary" onClick={() => window.print()}>
                Print or save PDF
              </Button>
            ) : undefined
          }
        >
          {track ? (
            track.steps?.map((r) => (
              <p key={r.label} className="py-2">
                {r.done ? "✓" : "○"} {r.label} · {dayMonthYear(r.date)}
              </p>
            ))
          ) : (
            <div id="studio-receipt" className="space-y-3">
              <style>{`@media print {
                body:has(#studio-receipt) * { visibility: hidden }
                #studio-receipt, #studio-receipt * { visibility: visible }
                body:has(#studio-receipt) *:has(#studio-receipt) { transform: none; overflow: visible }
                #studio-receipt { position: fixed; inset: 0 }
              }`}</style>
              <p className="hidden print:block">{row.label} · {row.id}</p>
              <p>
                {row.account} · {dayMonthYear(row.date)} · {row.time}
              </p>
              {row.items?.map((r) => (
                <p key={r.id}>
                  {r.label} · {minorCurrency().format(r.amount)}
                </p>
              ))}
              {row.shipping !== undefined && <p>Delivery · {minorCurrency().format(row.shipping)}</p>}
              {row.tax !== undefined && <p>Tax · {minorCurrency().format(row.tax)}</p>}
              <p>
                {row.details} · {minorCurrency().format(row.amount)}
              </p>
            </div>
          )}
        </Dialog>
      )}
    </>
  );
}
