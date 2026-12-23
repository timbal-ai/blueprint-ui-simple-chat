import { toast } from "@/house/controls/toast";
import { ExpenseSplit } from "@/house/money/expense-split";

export default function ExpenseSample() {
  return <ExpenseSplit className="mx-auto w-full max-w-md" label="Shared studio rental" amount={26875}
    people={["Sol Green", "Theo Li", "Billie Campos", "Inés Mora"].map(label => ({ id: label, label }))}
    onRequest={entries => { toast.success(`Requested payment from ${entries.map(e => e.label).join(", ")}`); }} />;
}
