import { useState } from "react";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { VerticalSteps } from "@/house/menu/vertical-steps";
import { Input } from "@/stacks/ui/input";

export default function Sample() {
  const [name, setName] = useState("Dock inspection");
  const [team, setTeam] = useState("Receiving");
  return <div className="launch-surface mx-auto max-w-sm">
    <VerticalSteps steps={[
      { id: "name", label: "Name the checklist", hint: "Use a name the shift will recognise.", summary: name, disabled: !name.trim(),
        content: <Input aria-label="Checklist name" value={name} onChange={e => setName(e.target.value)} /> },
      { id: "team", label: "Choose a team", hint: "Who will run the checks?", summary: team,
        content: <Select aria-label="Team" value={team} onValueChange={setTeam} options={["Receiving", "Dispatch", "Security"].map(value => ({ label: value, value }))} /> },
      { id: "review", label: "Review", hint: "Check the draft before saving.", summary: "Draft saved", content: <p>{name} · {team}</p> },
    ]} finishLabel="Save draft" onFinish={() => { toast.success(`${name} saved for ${team}`); }} />
  </div>;
}
