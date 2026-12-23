import { CreditCard, Wallet } from "@/house/icons";
import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { toast } from "@/house/controls/toast";
import { addDays, minorCurrency, today } from "@/house/format";
import { OrderCheckout } from "@/house/stock/order-checkout";
import { StudioPrint } from "./commerce-art";

export default function CheckoutSample() {
  const [card, setCard] = useState("Visa");
  return (
    <OrderCheckout
      label="Checkout"
      subtitle="Pier Studio · P-3786"
      basisPoints={725}
      editable
      address={
        <>
          Lia Ramos
          <br />
          18 Loom Lane, Portland, OR 97205
        </>
      }
      payment={
        <div className="space-y-2">
          <SegmentedControl
            layout="stretch"
            content="icon-label"
            className="h-12 [&_button]:h-10 [&_button]:gap-1 [&_button]:px-1"
            aria-label="Payment"
            value={card}
            onValueChange={setCard}
            options={[
              { value: "Visa", label: "Visa", icon: <CreditCard aria-hidden /> },
              { value: "Debit", label: "Debit", icon: <CreditCard aria-hidden /> },
              { value: "Wallet", label: "Wallet", icon: <Wallet aria-hidden /> },
            ]}
          />
          <p className="text-xs text-ink-secondary">
            {card === "Visa" ? "Visa • 0461 · 11/29" : card === "Debit" ? "Debit • 2384 · 03/30" : "Pier credit · 5308"}
          </p>
        </div>
      }
      items={[
        { id: "a", label: "Tidal Study No. 1", image: <StudioPrint />, price: 7200, quantity: 2 },
        { id: "b", label: "Westward", image: <StudioPrint variant={1} />, price: 5400, quantity: 1 },
        { id: "c", label: "Evening ferry", price: 3100, quantity: 1, image: <StudioPrint variant={2} /> },
      ]}
      shipping={[
        { id: "ground", label: "Standard", arrives: addDays(today(), 7), carrier: "Parcel House", price: 0 },
        { id: "air", label: "Express", arrives: addDays(today(), 5), carrier: "Jet Courier", price: 995 },
        { id: "local", label: "Next day", carrier: "Bike relay", arrives: addDays(today(), 1), price: 1995 },
      ]}
      coupons={[{ code: "CLAY10", percent: 10 }]}
      onOrder={({ expectedTotal }) => {
        toast.success(`Order placed · ${card} · ${minorCurrency().format(expectedTotal)}`);
      }}
    />
  );
}
