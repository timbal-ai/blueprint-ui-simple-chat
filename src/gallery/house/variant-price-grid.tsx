import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { VariantPriceGrid } from "@/house/stock/variant-price-grid";

const initial = ["Clay", "Reed", "Slate"].flatMap((color, i) => ["S", "M", "L"].map(size => ({
  id: `${color}-${size}`, color, size, price: 3800 + i * 200, locked: color === "Clay" && size === "L",
})));

export default function PriceGridSample() {
  const [variants, setVariants] = useState(initial);
  return <VariantPriceGrid label="Canvas overshirt" variants={variants} onApply={changes => {
    setVariants(variants.map(v => ({ ...v, price: changes[v.id] ?? v.price })));
    toast.success(`${Object.keys(changes).length} prices updated`);
  }} />;
}
