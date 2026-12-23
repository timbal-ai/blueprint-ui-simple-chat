import { useState } from "react";
import { ProductCatalog, type Listing } from "@/house/stock/product-catalog";
import { Button } from "@/stacks/ui/button";
import { OrderCheckout } from "@/house/stock/order-checkout";
import { addDays, today } from "@/house/format";
import { StudioPrint } from "./commerce-art";
import { Tote } from "./product-selection";

const products: Listing[] = ["High tide", "Walk to the pier", "Blue hour", "Night ferry", "Canal bag", "Market bag"].map(
  (label, i) => ({
    id: String(i),
    label,
    category: i < 4 ? "Prints" : "Bags",
    detail: i < 4 ? "Oak frame · A3" : "Waxed canvas",
    price: [7200, 3900, 5200, 8500, 6400, 6900][i],
    previous: i === 0 ? 9400 : undefined,
    quantity: [1, 0, 2, 0, 0, 0][i],
    rating: [4.6, 4.8, 4.4, 5, 4.9, 4.3][i],
    reviews: 38 + i * 7,
    stock: i === 5 ? 0 : 9,
    image: i < 4 ? <StudioPrint variant={i} /> : <Tote color={i === 4 ? "Ocean" : "Stone"} />,
  }),
);
export default function CatalogSample() {
  const [items, set] = useState(products);
  const [checkout, start] = useState<string>();
  const [paid, pay] = useState(false);
  const offers = [{ code: "PIER15", percent: 15 }];
  if (paid)
    return (
      <Button
        onClick={() => {
          set(products);
          pay(false);
          start(undefined);
        }}
      >
        Order received · Shop again
      </Button>
    );
  if (checkout !== undefined)
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => start(undefined)}>
          Back to prints
        </Button>
        <OrderCheckout
          label="Pier Studio"
          items={items.filter((p) => p.quantity)}
          basisPoints={775}
          initialCode={checkout}
          coupons={offers}
          shipping={[
            {
              id: "post",
              label: "Studio post",
              price: items.reduce((n, p) => n + p.quantity * p.price, 0) >= 9000 ? 0 : 650,
              arrives: addDays(today(), 5),
            },
          ]}
          payment="Debit • 3097"
          address="28 Cross Lane, Salem"
          onOrder={() => pay(true)}
        />
      </div>
    );
  return (
    <ProductCatalog
      label="Pier Studio"
      description="Winter collection · Dispatched from Salem"
      products={items}
      basisPoints={775}
      offers={offers}
      shipping={650}
      freeFrom={9000}
      onChange={(patch) => set((rows) => rows.map((p) => (p.id === patch.id ? { ...p, ...patch } : p)))}
      onCheckout={({ coupon }) => start(coupon?.code ?? "")}
    />
  );
}
