import { JsonViewer, type JsonValue } from "@/house/controls/json-viewer";

const EVENT: JsonValue = {
  id: "evt_7f21",
  type: "invoice.paid",
  created: "2026-03-14T09:26:53Z",
  livemode: true,
  data: {
    invoice: "INV-2044",
    customer: { id: "cus_31", name: "Quill & Fern", email: "billing@quillandfern.example" },
    currency: "usd",
    amount_paid: 12400,
    lines: [
      { description: "Team plan, 20 seats", quantity: 20, unit_amount: 580 },
      { description: "Priority support", quantity: 1, unit_amount: 800 },
    ],
    discount: null,
  },
};

export default function JsonViewerSample() {
  return (
    <div className="w-full max-w-xl">
      <JsonViewer data={EVENT} title="invoice.paid.json" maxHeight={360} />
    </div>
  );
}
