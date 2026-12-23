import { useState } from "react";

import { Select, type SelectGroup } from "@/house/controls/select";

const ROLES: SelectGroup[] = [
  {
    label: "Workspace",
    options: [
      { value: "admin", label: "Admin", description: "Manages members, billing and settings" },
      { value: "editor", label: "Editor", description: "Creates and edits projects" },
      { value: "viewer", label: "Viewer", description: "Reads and comments" },
    ],
  },
  {
    label: "Outside the workspace",
    options: [
      { value: "guest", label: "Guest", description: "Sees only the projects shared with them" },
      { value: "auditor", label: "Auditor", description: "Available on the Enterprise plan", disabled: true },
    ],
  },
];

export default function SelectSample() {
  const [role, setRole] = useState("editor");
  return (
    <div className="w-full max-w-xs">
      <Select label="Role" options={ROLES} value={role} onValueChange={setRole} />
    </div>
  );
}
