import { ParcelPackingBench } from "@/house/stock/parcel-packing-bench";
import { toast } from "@/house/controls/toast";

export default function PackingSample() {
  return <ParcelPackingBench label="Shipment 7516" boxes={[
    { id: "A", label: "Box A", limit: 2000 }, { id: "B", label: "Box B", limit: 1500 },
  ]} items={[
    { id: "pot", label: "Cast iron pot", grams: 1600, box: "A" },
    { id: "lid", label: "Glass lid", grams: 540, box: "A" },
    { id: "cloth", label: "Linen towel", grams: 160, box: "A" },
    { id: "fork", label: "Serving fork", grams: 320, box: "B" },
  ]} onSeal={split => { toast.success(`Sealed · ${Object.keys(split).length} items`); }} />;
}
