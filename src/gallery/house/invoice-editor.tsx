import { toast } from "@/house/controls/toast";
import { minorCurrency } from "@/house/format";
import { InvoiceEditor } from "@/house/money/invoice-editor";

export default function InvoiceSample() {
  return <InvoiceEditor className="mx-auto w-full max-w-4xl" label="Invoice · ST-0284"
    clients={[{ id: "a", label: "Pine & Loom" }, { id: "b", label: "Eastfold Press" }]}
    discountBps={500} lines={[
      { label: "Exhibition prints", quantity: 12, price: 6250, taxBps: 825 },
      { label: "On-site installation", quantity: 2, price: 12750, taxBps: 500 },
    ]} onSend={({ total }) => { toast.success(`Invoice sent · ${minorCurrency().format(total)}`); }} />;
}
