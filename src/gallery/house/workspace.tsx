import { useState } from "react";
import { GlyphButton } from "@/house/controls/glyph-button";
import { Clock, Phone } from "@/house/icons";
import { Pane, PaneFacts, PaneSection, Workspace } from "@/house/layout/workspace";
import { GroupedList } from "@/house/list/grouped-list";
import { toast } from "@/house/controls/toast";
import { Button } from "@/stacks/ui/button";
import { Textarea } from "@/stacks/ui/textarea";

const claims = [
  { id: "C-204", who: "Harbour Bakery", what: "Water under the oven line", since: "Since Monday", sum: "$4,200", note: "The leak came back after the valve was changed. We close at two; the assessor can come after that." },
  { id: "C-207", who: "Mill Lane Dental", what: "Broken display window", since: "Since Tuesday", sum: "$900", note: "The glazier needs your approval before he orders the pane." },
  { id: "C-209", who: "North Quay Books", what: "Damp in the storeroom", since: "Today", sum: "$2,650", note: "Three shelves are wet. Photos are attached to the first message." },
];

export default function WorkspaceSample() {
  const [id, open] = useState(claims[0].id);
  const [notes, write] = useState<Record<string, string>>({});
  const claim = claims.find((item) => item.id === id)!;
  return (
    <div className="@container/page flex h-120 w-full flex-col overflow-hidden rounded-xl border border-hairline bg-card">
      <Workspace className="border-t-0">
        <Pane size="list" title="To assess" count={claims.length} flush>
          <div className="p-1.5">
            <GroupedList selected={id} onSelect={open} groups={[{ id: "open", label: "This week", rows: claims.map((item) => ({ id: item.id, title: item.who, description: item.what })) }]} />
          </div>
        </Pane>
        <Pane title={claim.who} line={claim.id} acts={<><GlyphButton size="sm" variant="ghost" label="Later" onClick={() => toast("Moved to tomorrow")}><Clock /></GlyphButton><GlyphButton size="sm" variant="ghost" label="Call" onClick={() => toast(`Calling ${claim.who}`)}><Phone /></GlyphButton></>}>
          <PaneSection><PaneFacts facts={[["Claimed", claim.sum], ["Waiting", claim.since]]} /></PaneSection>
          <PaneSection title="What they said"><p className="text-sm leading-6 text-ink">{claim.note}</p></PaneSection>
        </Pane>
        <Pane size="side" title="Assessment" acts={<Button size="sm" disabled={!notes[id]?.trim()} onClick={() => toast.success("Assessment saved")}>Save</Button>}>
          <Textarea aria-label="Assessment" minRows={5} placeholder="What was found, and what is covered" value={notes[id] ?? ""} onValueChange={(text) => write({ ...notes, [id]: text })} />
        </Pane>
      </Workspace>
    </div>
  );
}
