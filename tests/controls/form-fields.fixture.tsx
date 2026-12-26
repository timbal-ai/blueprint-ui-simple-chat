import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import "@/index.css";
import { AmountInput } from "@/house/controls/amount-input";
import { DatePicker } from "@/house/controls/date-picker";
import { Dialog } from "@/house/controls/dialog";
import { FieldRow } from "@/house/controls/field";
import { CurrencyInput } from "@/stacks/ui/currency-input";
import { Input } from "@/stacks/ui/input";
import { Textarea } from "@/stacks/ui/textarea";

/** Opened after its children have measured themselves, as a product's own dialog does. */
function Native({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => dialog.current?.showModal(), []);
  return <dialog ref={dialog} onClose={onClose}>{children}</dialog>;
}

export function Example() {
  const [open, setOpen] = useState<"native" | "form">();
  const [price, setPrice] = useState<number | null>(null);
  const [dinars, setDinars] = useState<number | null>(null);
  const close = () => setOpen(undefined);
  return (
    <>
      <CurrencyInput label="Price" locale="es-ES" value={price} onValueChange={setPrice} />
      <output id="price">{String(price)}</output>
      <CurrencyInput label="Dinars" locale="es-ES" currencies={[{ code: "KWD", symbol: "KD", name: "Dinar", region: "KW", decimals: 3 }]} value={dinars} onValueChange={setDinars} />
      <output id="dinars">{String(dinars)}</output>
      <AmountInput label="Total" />
      <button onClick={() => setOpen("native")}>Open the native dialog</button>
      <button onClick={() => setOpen("form")}>Open the form</button>
      {open === "native" && <Native onClose={close}><Textarea label="Note" /></Native>}
      <Dialog open={open === "form"} onOpenChange={close} title="Schedule">
        <FieldRow><Input label="Reference" /><DatePicker label="Delivery" /></FieldRow>
      </Dialog>
    </>
  );
}

// No StrictMode: it runs effects twice, and the second run would measure an open dialog.
createRoot(document.getElementById("root")!).render(<Example />);
