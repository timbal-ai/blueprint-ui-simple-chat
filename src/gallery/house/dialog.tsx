import { useState } from "react";

import { Dialog } from "@/house/controls/dialog";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";

export default function DialogSample() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Spring catalogue");
  const [draft, setDraft] = useState(name);
  return (
    <div className="flex min-h-64 flex-col items-center justify-center gap-3">
      <p className="text-body text-ink">{name}</p>
      <Button variant="secondary" onClick={() => { setDraft(name); setOpen(true); }}>Rename</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Rename the project" confirmLabel="Rename" onConfirm={() => setName(draft.trim() || name)}>
        <Input aria-label="Name" value={draft} onValueChange={setDraft} />
      </Dialog>
    </div>
  );
}
