import { BillingHistory, type BillingInvoice } from "@/house/money/billing-history";
import { receipt } from "./billing-receipt";
const invoices: BillingInvoice[] = Array.from({ length: 12 }, (_, i) => {
  const month = String(i + 1).padStart(2, "0"),
    seats = 6 + 2 * Math.floor(i / 3),
    extra = i % 3 === 0 && i > 0 ? 1480 : 0;
  return {
    id: `NP-27-${month}`,
    date: `2027-${month}-14`,
    period: `${month}/2027 · North Pier`,
    seats,
    status: i === 11 ? "estimate" : i === 7 ? "retried" : "paid",
    method: "Mastercard •••• 8172",
    taxLabel: "VAT · 20%",
    tax: Math.round((seats * 1600 + extra) / 5),
    note: extra ? "Two members joined mid-cycle." : "Based on assigned licences.",
    lines: [
      { id: "plan", label: "Workshop", detail: `${seats} × €16.00`, amount: seats * 1600 },
      ...(extra ? [{ id: "extra", label: "Partial period", detail: "Two seats · 14 days", amount: extra }] : []),
    ],
  };
});
export default function Sample() {
  return <BillingHistory label="Invoice history · North Pier" currency="EUR" invoices={invoices} onDownload={receipt} />;
}
