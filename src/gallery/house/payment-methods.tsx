import { useState } from "react";

import { toast } from "@/house/controls/toast";
import { PaymentMethods } from "@/house/money/payment-methods";
export default function PaymentMethodsSample() {
  const [cards, set] = useState([
    { id: "1", label: "Travel", lastFour: "0481" },
    { id: "2", label: "Operations", lastFour: "7421" },
  ]);
  const [id, pick] = useState<string | null>("1");
  return (
    <PaymentMethods
      className="mx-auto w-full max-w-md"
      label="Saved cards"
      cards={cards}
      defaultId={id}
      onDefault={pick}
      address={["Marea Studio", "Calle del Prado 83", "28014 Madrid"]}
      onAdd={() => {
        set([...cards, { id: String(cards.length + 1), label: "Provider", lastFour: String(9820 + cards.length) }]);
        toast.success("Demo card returned by provider");
      }}
    />
  );
}
