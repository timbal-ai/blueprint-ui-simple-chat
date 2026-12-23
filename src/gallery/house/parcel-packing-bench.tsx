import { ParcelPackingBench } from "@/house/stock/parcel-packing-bench";
import { toast } from "@/house/controls/toast";

export default function PackingSample() {
  return (
    <ParcelPackingBench
      className="max-w-none"
      label="Shipment 7516"
      subtitle="Etta Lake · Dover, NH · Parcel House"
      boxes={[
        { id: "A", label: "Box A", dimensions: "40 × 24 × 20 cm", limit: 2000 },
        { id: "B", label: "Box B", dimensions: "36 × 20 × 18 cm", limit: 1500 },
      ]}
      items={[
        { id: "pot", label: "Cast iron pot", grams: 1600, box: "A" },
        { id: "lid", label: "Glass lid", grams: 540, box: "A" },
        { id: "cloth", label: "Linen towel", grams: 160, box: "A" },
        { id: "fork", label: "Serving fork", grams: 320, box: "A" },
      ]}
      onSeal={(split) => {
        toast.success(`Sealed · ${Object.keys(split).length} items`);
      }}
    />
  );
}
