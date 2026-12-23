import { useState } from "react";

import { SegmentedControl } from "@/house/controls/segmented-control";
import { CalendarDays, Layers, List } from "@/house/icons";

const VIEWS = [
  { value: "list", label: "List", icon: <List /> },
  { value: "board", label: "Board", icon: <Layers /> },
  { value: "calendar", label: "Calendar", icon: <CalendarDays /> },
];

export default function SegmentedControlSample() {
  const [view, setView] = useState("list");
  return <SegmentedControl aria-label="Orders view" content="icon-label" options={VIEWS} value={view} onValueChange={setView} />;
}
