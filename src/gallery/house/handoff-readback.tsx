import { HandoffReadback } from "@/house/access/handoff-readback";
import { toast } from "@/house/controls/toast";

const owners = [{ id: "jo", label: "Jo Vale" }, { id: "maya", label: "Maya Webb" }];

export default function HandoffSample() {
  return <HandoffReadback title="Morning shift · Cold store" owners={owners} notes={[
    { id: "gate", label: "Gate 3 closed", detail: "Direct deliveries to gate 2." },
    { id: "check", label: "08:00 · Temperature check", detail: "Record both freezer readings before unloading.", critical: true },
    { id: "dock", label: "Dock inspection", detail: "Maintenance arrives at noon." },
  ]} onAccept={({ check }) => { toast.success(`Assigned to ${owners.find(({ id }) => id === check.owner)?.label}`); }} />;
}
