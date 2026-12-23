import { useState } from "react";
import { CartItem } from "@/house/stock/cart-item";
import { StudioPrint } from "./commerce-art";

export default function CartSample() {
  const [counts, setCounts] = useState([2, 1, 1]);
  return <section aria-label="Studio prints" className="mx-auto w-full max-w-md divide-y divide-hairline rounded-(--r-card) bg-card px-4 shadow-(--shadow-surface)">
    {["Tidal Study No. 1", "Westward", "Morning light"].map((label, i) =>
      <CartItem key={label} label={label} image={<StudioPrint variant={i} />} detail="30 × 40 cm"
        price={i ? 5400 : 7200} stock={i === 2 ? 0 : 5} quantity={counts[i]} compact={i === 1}
        onQuantity={async n => {
          await new Promise(resolve => setTimeout(resolve, 300));
          setCounts(prev => prev.map((v, j) => j === i ? n : v));
        }} />)}
  </section>;
}
