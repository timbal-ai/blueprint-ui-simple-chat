import { useState } from "react";

import { FilterChips, type FilterChipOption } from "@/stacks/ui/filter-chips";

const STAGES: FilterChipOption[] = [
  { value: "lead", label: "Lead", count: 42 },
  { value: "qualified", label: "Qualified", count: 18 },
  { value: "proposal", label: "Proposal", count: 9 },
  { value: "negotiation", label: "Negotiation", count: 5 },
  { value: "won", label: "Won", count: 27 },
];

export default function FilterChipsSample() {
  const [stages, setStages] = useState(["qualified", "proposal"]);
  return <FilterChips aria-label="Filter deals by stage" options={STAGES} value={stages} onValueChange={setStages} />;
}
