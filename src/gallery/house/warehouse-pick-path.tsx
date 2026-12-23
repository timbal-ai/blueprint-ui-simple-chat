import { toast } from "@/house/controls/toast";
import { WarehousePickPath } from "@/house/stock/warehouse-pick-path";

export default function PickSample() {
  return <WarehousePickPath label="West hall · Run 28" stops={[
    { id: "1", bay: "A1", label: "Brass hinge", units: 8, aisle: 0, shelf: 0 },
    { id: "2", bay: "A3", label: "Latch", units: 4, aisle: 0, shelf: 2 },
    { id: "3", bay: "C3", label: "Oak knob", units: 6, aisle: 2, shelf: 2 },
    { id: "4", bay: "C2", label: "Door stop", units: 2, aisle: 2, shelf: 1 },
    { id: "5", bay: "D1", label: "Wall hook", units: 5, aisle: 3, shelf: 0 },
  ]} onSubmit={counts => { toast.success(`${Object.keys(counts).length} bays checked`); }} />;
}
