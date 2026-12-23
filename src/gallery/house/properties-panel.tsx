import { useState } from "react";
import { PropertiesPanel } from "@/house/record/properties-panel";

export default function PropertiesSample() {
  const [state, setState] = useState("Proof");
  const [owner, setOwner] = useState("Ana Costa");
  const [priority, setPriority] = useState("Normal");
  const [date, setDate] = useState<string | null>("2027-01-15");
  const [copies, setCopies] = useState(250);
  const [labels, setLabels] = useState<readonly string[]>(["Linen"]);
  const choices = (...names: string[]) => names.map(label => ({ id: label, label }));
  return <PropertiesPanel title="Print run" reference="ED-42" className="mx-auto w-full max-w-sm" fields={[
    { id: "state", kind: "state", label: "Stage", options: choices("Proof", "Press", "Delivery"), value: state, onChange: setState },
    { id: "priority", kind: "priority", label: "Priority", options: choices("Normal", "Rush"), value: priority, onChange: setPriority },
    { id: "owner", kind: "person", label: "Editor", options: choices("Ana Costa", "Jo Park"), value: owner, onChange: setOwner },
    { id: "labels", kind: "labels", label: "Finish", options: choices("Linen", "Foil", "Gloss"), value: labels, onChange: setLabels },
    { id: "date", kind: "date", label: "Ship by", value: date, onChange: setDate },
    { id: "copies", kind: "number", label: "Copies", options: [100, 250, 500, 1000], value: copies, onChange: setCopies },
  ]} />;
}
