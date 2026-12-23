import { useState } from "react";
import { ContextActions } from "@/house/overlay/context-actions";
import { toast } from "@/house/controls/toast";
import { Button } from "@/stacks/ui/button";

export default function ContextSample() {
  const [team, setTeam] = useState("Dispatch");
  const [pinned, setPinned] = useState(true);
  const [archived, setArchived] = useState(false);
  return <div className="mx-auto max-w-xs">
    {archived ? <Button variant="secondary" onClick={() => setArchived(false)}>Restore route</Button> :
      <ContextActions label="Route actions" groups={[
        { items: [
          { label: "Copy route ID", run: async () => { await navigator.clipboard.writeText("RT-284"); toast.success("Route ID copied"); } },
          { label: "Assign team", submenu: [{ items: ["Dispatch", "Field service", "Returns"].map(label => ({ label, run: () => setTeam(label) })) }] },
          { label: "Pin to today", checked: pinned, run: () => setPinned(!pinned) },
        ] },
        { items: [{ label: "Archive", destructive: true, run: () => {
          setArchived(true);
          toast("Route archived", { action: { label: "Undo", onClick: () => setArchived(false) } });
        } }] },
      ]}>
        <div className="window-card p-4 text-body">
          <div className="flex justify-between text-xs text-ink-secondary"><span>RT-284</span>{pinned && "Pinned"}</div>
          <h2 className="mt-5 text-heading font-medium">North depot → Marina</h2>
          <p className="mt-1 text-ink-secondary">{team} · 8 stops</p>
        </div>
      </ContextActions>}
  </div>;
}
