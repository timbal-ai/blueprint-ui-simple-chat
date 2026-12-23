import { useState } from "react";
import { ProductCard } from "@/house/stock/product-card";
import { StudioPrint } from "./commerce-art";

export default function ProductSample() {
  const [, setQuantity] = useState(0);
  const [, setSaved] = useState(false);
  return <ProductCard label="Tidal Study No. 1" detail="Framed print · 30 × 40 cm" image={<StudioPrint />}
    price={7200} previous={9000} stock={8} rating={4.9} reviews={62} onQuantity={setQuantity} onSave={setSaved} />;
}
