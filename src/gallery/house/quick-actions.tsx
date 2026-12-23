import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { Calendar, File, Tasks } from "@/house/icons";
import { QuickActions } from "@/house/menu/quick-actions";

export default function Sample() {
  const [drafts, setDrafts] = useState<string[]>([]);
  return <div className="mx-auto flex w-full max-w-xs items-center justify-between gap-4 py-4">
    <div className="space-y-2 text-body">
      <h2 className="text-heading font-medium">Project drafts</h2>
      {drafts.map((draft, i) => <p key={i}>{draft}</p>)}
    </div>
    <QuickActions label="Create draft" actions={["Task", "Note", "Meeting"].map((label, i) => ({
      id: label, label, icon: [<Tasks />, <File />, <Calendar />][i], onSelect: () => {
        setDrafts([...drafts, `Untitled ${label.toLowerCase()}`]);
        toast.success(`${label} created`, { id: "draft", action: { label: "Undo", onClick: () => setDrafts(drafts) } });
      },
    }))} />
  </div>;
}
