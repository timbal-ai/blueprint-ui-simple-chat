import { useState } from "react";
import { PaymentMethods, type PaymentMethodsProps } from "@/house/money/payment-methods";
import { Dialog } from "@/house/controls/dialog";
import { Input } from "@/stacks/ui/input";
import { save } from "@/house/confirm/save";
export default function Sample() {
  const [cards, set] = useState<PaymentMethodsProps["cards"]>(
    ["Visa", "Mastercard", "Amex"].map((label, i) => ({
      id: label,
      label,
      nickname: ["Studio", "Production", "Transport"][i],
      owner: ["Paz Río", "Ira Neal", "Alex Rey"][i],
      lastFour: ["7618", "8172", "1463"][i],
      expires: ["04/29", "06/30", "02/27"][i],
      added: `2026-0${i + 2}-18`,
      last: ["€224 · Jan 1", "€164 · Oct 1", "€95 · Jun 1"][i],
      expiring: i === 2,
    })),
  );
  const [id, pick] = useState<string | null>("Visa"),
    [address, edit] = useState(["North Pier Cooperative", "24 Wharf Close, Bristol BS1 2NT"]),
    [target, show] = useState<string>(),
    [name, rename] = useState("");
  return (
    <>
      <PaymentMethods
        label="Payment methods"
        cards={cards}
        defaultId={id}
        onDefault={pick}
        address={address}
        onAddress={edit}
        next="Feb 1 · €224 before VAT"
        email="office@northpier.example"
        onAdd={() => show("")}
        onReplace={show}
        onRemove={(key) => set(cards.filter((x) => x.id !== key))}
      />
      <Dialog
        open={target !== undefined}
        onOpenChange={() => show(undefined)}
        title="Demo payment provider"
        description="Use a simulated payment method. No payment details are collected."
        confirmLabel={target ? "Replace card" : "Add card"}
        onConfirm={async () => {
          const card = {
            id: target || crypto.randomUUID(),
            label: "Visa",
            lastFour: String(6100 + Math.floor(Math.random() * 900)),
            owner: "Paz Río",
            nickname: name || "Office",
            expires: "07/30",
          };
          await save({
            send: async () => set(target ? cards.map((x) => (x.id === target ? card : x)) : [...cards, card]),
            undo: async () => set(cards),
            done: "Payment method updated",
          });
          rename("");
        }}
      >
        <Input label="Card nickname" value={name} onValueChange={rename} />
      </Dialog>
    </>
  );
}
