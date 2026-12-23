import { addDays, today } from "@/house/format";
import { RefundRequest } from "@/house/stock/refund-request";
import { StudioPrint } from "./commerce-art";

export default function RefundSample() {
  return <RefundRequest className="max-w-md" label="Return · Order 3284" destination="Visa •••• 0461" expected={addDays(today(), 7)}
    items={[
      { id: "a", label: "Tidal Study", price: 7200, quantity: 3, unitTax: 594, image: <StudioPrint /> },
      { id: "b", label: "Westward", price: 5400, quantity: 1, unitTax: 446, image: <StudioPrint variant={1} /> },
      { id: "c", label: "Morning light", blocked: "Custom edition", price: 9900, quantity: 1, unitTax: 817, image: <StudioPrint variant={2} /> },
    ]} reasons={[{ value: "damage", label: "Damaged frame" }, { value: "size", label: "Wrong size" }, { value: "other", label: "Other" }]}
    onRequest={() => new Promise(resolve => setTimeout(resolve, 450))} />;
}
