import { useState } from "react";

import { Breadcrumbs, type BreadcrumbItem } from "@/stacks/ui/breadcrumbs";
import { Folder } from "@/house/icons";

// Root first; the last item is the current page.
const PATH: BreadcrumbItem[] = [
  { id: "root", label: "All files", icon: <Folder /> },
  { id: "clients", label: "Clients" },
  { id: "northwind", label: "Northwind Traders" },
  { id: "2026", label: "2026" },
  { id: "contracts", label: "Contracts" },
];

export default function BreadcrumbsSample() {
  const [depth, setDepth] = useState(PATH.length);
  // A crumb click opens that folder: the index is the crumb's place in `items`, also for picks in the "…" menu.
  return <Breadcrumbs aria-label="Folders" items={PATH.slice(0, depth)} onNavigate={(_item, index) => setDepth(index + 1)} />;
}
