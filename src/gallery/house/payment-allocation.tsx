import { toast } from "@/house/controls/toast";
import { useState } from "react";
import { addDays, minorCurrency, today } from "@/house/format";
import { PaymentAllocation, type OpenInvoice } from "@/house/record/payment-allocation";

const INVOICES: OpenInvoice[] = [
  { id: "f-1182", label: "INV-1182 · Boiler service", due: addDays(today(), -34), open: 124_000 },
  { id: "f-1201", label: "INV-1201 · Pump replacement", due: addDays(today(), -6), open: 268_050 },
  { id: "f-1219", label: "INV-1219 · Winter contract", due: addDays(today(), 12), open: 190_000 },
];

/** One transfer that pays the two late invoices and part of the third. */
export default function PaymentAllocationSample() {
  const [posted, set] = useState(false);
  return (
    <PaymentAllocation
      label="Payment from Hotel Miramar"
      posted={posted}
      transfer={{
        sender: "Hotel Miramar · Accounts payable",
        method: "Bank wire",
        date: today(),
        reference: "TR 8479 9231",
        account: "Operating • 3972",
        memo: "Heating work and service retainer",
      }}
      payment={450_000}
      invoices={INVOICES.map((r) => ({ ...r, issued: addDays(r.due, -30) }))}
      onApply={(split) => {
        set(true);
        toast.success(`${minorCurrency().format(Object.values(split).reduce((sum, part) => sum + part, 0))} applied`);
      }}
    />
  );
}
