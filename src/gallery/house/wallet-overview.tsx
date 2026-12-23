import { useState } from "react";
import { today, addDays, minorCurrency } from "@/house/format";
import { Dialog } from "@/house/controls/dialog";
import { Input } from "@/stacks/ui/input";
import { WalletOverview } from "@/house/money/wallet-overview";
import { Send, ArrowDown, Plus } from "@/house/icons";
import { Commit, Field } from "@/house/money/parts";
import { parseUnits } from "@/house/money/ledger";
import { toast } from "@/house/controls/toast";
const cards = ["Daily", "Travel", "Print", "Online", "Team"].map((label, i) => ({
  id: String(i),
  account: String(i % 3),
  label,
  lastFour: ["0312", "8123", "7635", "9416", "8326"][i],
}));
const accounts = ["Main • 3076", "Trips • 9817", "Supplies • 7413"].map((label, i) => ({
  label,
  id: String(i),
  amount: [427391, 232758, 781245][i],
}));
const payouts = accounts.flatMap((a) =>
  [1, 4, 8, 12, 15, 19, 24].map((n, i) => ({
    id: a.id + i,
    account: a.id,
    label: "Partner settlement",
    amount: 17549 + i * 391 + Number(a.id) * 5800,
    date: addDays(today(), n),
  })),
);
export default function Sample() {
  const [requests, log] = useState<{ contact: string; account: string; amount: number }[]>([]);
  const [balances, set] = useState(accounts),
    [active, open] = useState<{ id: string; label: string }>(),
    [raw, type] = useState(""),
    [person, edit] = useState("");
  const [bills, update] = useState(
    accounts.flatMap((a) =>
      ["Fibre", "Workspace", "Studio rental"].map((label, i) => ({
        id: a.id + i,
        account: a.id,
        label,
        detail: "Monthly",
        date: addDays(today(), [2, 6, 19][i]),
        amount: [4235, 2699, 94000][i] + Number(a.id) * 1000,
        paused: false,
      })),
    ),
  );
  const account = balances.find((a) => a.id === active?.id);
  const amount = parseUnits(raw, 2) ?? 0;
  return (
    <>
      <WalletOverview
        label="Company wallet"
        owner="Jamie Lobo"
        balance={balances[0].amount}
        cards={cards}
        accounts={balances.map((a) => ({ ...a, trend: [-27000, -41300, -7600, -13000, 1500, 4700, 0].map((n) => a.amount + n) }))}
        bills={bills}
        payouts={payouts}
        onPause={({ id, paused }) => update((old) => old.map((b) => (b.id === id ? { ...b, paused } : b)))}
        actions={["Send", "Request", "Top up"].map((label, i) => ({
          icon: [Send, ArrowDown, Plus][i],
          label,
          run: (id) => {
            open({ id, label });
            type("");
            edit("");
          },
        }))}
      />
      {requests.length > 0 && (
        <section className="mt-4 divide-y divide-hairline text-body">
          <h3 className="pb-2 font-medium">Pending requests</h3>
          {requests.map((r, i) => (
            <div key={i} className="flex flex-wrap justify-between gap-2 py-3">
              <span>
                {r.contact} · {r.account}
              </span>
              <span>{minorCurrency().format(r.amount)}</span>
            </div>
          ))}
        </section>
      )}
      {active && account && (
        <Dialog open title={`${active.label} · ${account.label}`} onOpenChange={() => open(undefined)}>
          <div className="space-y-4">
            {active.label !== "Top up" ? <Input label="Contact" value={person} onValueChange={edit} /> : <p>Funding account • 8451</p>}
            <Field
              label="Amount"
              digits={2}
              raw={raw}
              set={type}
              error={active.label === "Send" && amount > account.amount ? "Insufficient funds" : undefined}
            />
            <Commit
              disabled={!amount || (active.label !== "Top up" && !person.trim()) || (active.label === "Send" && amount > account.amount)}
              act={`${active.label} ${minorCurrency().format(amount)}`}
              context={`${account.label} · ${person || "Funding account • 8451"}`}
              run={() => {
                if (active.label === "Request") log((old) => [{ contact: person, account: account.label, amount }, ...old]);
                else
                  set((old) =>
                    old.map((r) => (r === account ? { ...r, amount: r.amount + (active.label === "Send" ? -amount : amount) } : r)),
                  );
                toast.success(active.label === "Request" ? `Payment requested from ${person}` : "Balance updated");
                open(undefined);
              }}
            />
          </div>
        </Dialog>
      )}
    </>
  );
}
