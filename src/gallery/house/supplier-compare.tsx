import { useState } from "react";
import { SupplierCompare } from "@/house/stock/supplier-compare";

export default function SupplierSample() {
  const [chosen, setChosen] = useState<string>();
  return <SupplierCompare label="Oak frames · 30 × 40 cm" className="max-w-4xl" units={180} maxDays={8} chosen={chosen} onChoose={setChosen} suppliers={[
    { id: "a", label: "Alder Works", minimum: 120, price: 1280, days: 6, freight: 3800, rating: 4.8 },
    { id: "b", label: "Birch Mill", minimum: 100, price: 1350, days: 3, freight: 5200, rating: 4.9 },
    { id: "c", label: "Coast Timber", minimum: 60, price: 1310, days: 10, freight: 2400, rating: 4.6 },
  ]} />;
}
