import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { toast } from "@/house/controls/toast";
import { addDays, minorCurrency, today } from "@/house/format";
import { OrderCheckout } from "@/house/stock/order-checkout";
import { StudioPrint } from "./commerce-art";

export default function CheckoutSample() {
  const [card, setCard] = useState("Visa");
  return <OrderCheckout label="Checkout" className="max-w-3xl" editable
    address={<>Lia Ramos<br />18 Loom Lane, Portland, OR 97205</>}
    payment={<SegmentedControl aria-label="Payment" value={card} onValueChange={setCard} options={[
      { value: "Visa", label: "Visa • 0461" }, { value: "Debit", label: "Debit • 2384" },
    ]} />} items={[
    { id: "a", label: "Tidal Study No. 1", image: <StudioPrint />, price: 7200, quantity: 2 },
    { id: "b", label: "Westward", image: <StudioPrint variant={1} />, price: 5400, quantity: 1 },
  ]} shipping={[
    { id: "ground", label: "Standard", arrives: addDays(today(), 7), price: 450 },
    { id: "air", label: "Express", arrives: addDays(today(), 5), price: 995 },
  ]} coupons={[{ code: "CLAY10", percent: 10 }]} onOrder={({ expectedTotal }) => {
    toast.success(`Order placed · ${card} · ${minorCurrency().format(expectedTotal)}`);
  }} />;
}
