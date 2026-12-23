import { useState } from "react";

import { TreeView, type TreeNode } from "@/stacks/ui/tree-view";

const FILES: TreeNode[] = [
  {
    id: "src",
    label: "src",
    children: [
      {
        id: "components",
        label: "components",
        children: [
          { id: "button", label: "button.tsx", badge: "M", badgeLabel: "Modified", badgeTone: "warning" },
          { id: "dialog", label: "dialog.tsx" },
          { id: "toast", label: "toast.tsx", badge: "U", badgeLabel: "Untracked", badgeTone: "success" },
        ],
      },
      {
        id: "pages",
        label: "pages",
        badge: "+2",
        badgeLabel: "2 new files",
        children: [
          { id: "home", label: "home.tsx" },
          { id: "pricing", label: "pricing.tsx" },
        ],
      },
      { id: "app", label: "app.tsx" },
    ],
  },
  { id: "public", label: "public", children: [{ id: "favicon", label: "favicon.svg" }] },
  { id: "package", label: "package.json" },
  { id: "readme", label: "README.md" },
];

export default function TreeViewSample() {
  const [selected, setSelected] = useState<string | null>("button");
  return (
    <div className="w-full max-w-xs">
      <TreeView
        aria-label="Project files"
        items={FILES}
        value={selected}
        onValueChange={setSelected}
        defaultExpanded={["src", "components"]}
      />
    </div>
  );
}
