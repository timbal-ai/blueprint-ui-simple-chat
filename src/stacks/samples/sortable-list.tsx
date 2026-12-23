import { useState } from "react";

import { SortableList, type SortableListItem } from "@/stacks/ui/sortable-list";

const STAGES: SortableListItem[] = [
  { id: "lead", label: "New lead", description: "Inbound form or referral", trailing: 24 },
  { id: "qualified", label: "Qualified", description: "Budget and timeline confirmed", trailing: 11 },
  { id: "proposal", label: "Proposal sent", description: "Waiting on a reply", trailing: 7 },
  { id: "negotiation", label: "Negotiation", description: "Terms under review", trailing: 4 },
  { id: "won", label: "Closed won", description: "Contract signed", trailing: 38 },
];

export default function SortableListSample() {
  const [stages, setStages] = useState(STAGES);
  return <SortableList className="w-full max-w-sm" aria-label="Pipeline stages" items={stages} onItemsChange={setStages} numbered />;
}
