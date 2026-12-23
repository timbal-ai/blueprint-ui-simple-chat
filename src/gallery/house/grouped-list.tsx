import { useState } from "react";
import { StatusIcon } from "@/stacks/ui/status-icon";
import { GroupedList } from "@/house/list/grouped-list";

export default function GroupedSample() {
  const [selected, select] = useState("cover");
  return <GroupedList className="mx-auto w-full max-w-lg" selected={selected} onSelect={select} groups={[
    { id: "waiting", label: "Awaiting proof", mark: <StatusIcon status="in-progress" label={null} />, rows: [
      { id: "cover", reference: "ED-42", title: "Check cover registration", priority: "high", person: "Ana Costa" },
      { id: "paper", reference: "ED-45", title: "Confirm paper weight", priority: "medium", person: null },
    ] },
    { id: "done", label: "Approved", mark: <StatusIcon status="done" label={null} className="[&>g]:text-ink!" />, rows: [
      { id: "ink", reference: "ED-38", title: "Choose ink samples", priority: "low", person: "Jo Park" },
    ] },
  ]} />;
}
