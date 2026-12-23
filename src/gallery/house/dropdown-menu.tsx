import { useState } from "react";
import { Archive, Copy, Link, Pencil, Trash } from "@/house/icons";
import { DropdownMenu, type DropdownMenuGroup } from "@/house/controls/dropdown-menu";

const GROUPS: DropdownMenuGroup[] = [
  {
    items: [
      { id: "rename", label: "Rename", icon: <Pencil /> },
      { id: "duplicate", label: "Duplicate", icon: <Copy /> },
      { id: "copy-link", label: "Copy link", icon: <Link />, description: "Anyone at Alder can open it" },
    ],
  },
  {
    label: "Notify me about",
    items: [
      { id: "comments", label: "Comments", checkbox: true },
      { id: "status", label: "Status changes", checkbox: true },
    ],
  },
  {
    items: [
      { id: "archive", label: "Archive", icon: <Archive /> },
      { id: "delete", label: "Delete project", icon: <Trash />, destructive: true },
    ],
  },
];

export default function DropdownMenuSample() {
  const [notify, setNotify] = useState(["comments"]);

  return (
    <div className="flex h-96 items-start justify-center">
      <DropdownMenu trigger="Project actions" groups={GROUPS} value={notify} onValueChange={setNotify} />
    </div>
  );
}
