import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { VariantPriceGrid } from "@/house/stock/variant-price-grid";

const initial = ["Clay", "Reed", "Slate"].flatMap((color, i) =>
  ["S", "M", "L"].map((size) => ({
    id: `${color}-${size}`,
    color,
    size,
    stock: 11 + i * 4,
    contract: "Wholesale rate through June",
    price: 3800 + i * 200,
    locked: color === "Clay" && size === "L",
  })),
);

export default function PriceGridSample() {
  const [variants, setVariants] = useState(initial);
  return (
    <VariantPriceGrid
      label="Canvas overshirt"
      subtitle="COT-68 · 3 sizes · 3 finishes"
      adjustment={350}
      className="max-w-none"
      variants={variants}
      onApply={(changes) => {
        setVariants(variants.map((v) => ({ ...v, price: changes[v.id] ?? v.price })));
        toast.success(`${Object.keys(changes).length} prices updated`);
      }}
    />
  );
}
