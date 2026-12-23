import { useState } from "react";

import { money } from "@/house/format";
import { MoreHorizontal } from "@/house/icons";
import { Cell, Row } from "@/house/layout/grid";
import { OpenLink } from "@/house/layout/open-link";
import { Panel, PanelEmpty, SectionHeading } from "@/house/layout/panel";
import { Button } from "@/stacks/ui/button";
import { DropdownMenu } from "@/house/controls/dropdown-menu";
import { SegmentedControl } from "@/house/controls/segmented-control";

const UNPAID = [
  { id: "INV-1031", client: "Fernbrook", days: 34, amount: 4_200 },
  { id: "INV-1036", client: "Tarn & Vale", days: 21, amount: 7_350 },
  { id: "INV-1040", client: "Osk Works", days: 9, amount: 980 },
];

const REQUESTS = [
  { id: "PR-212", title: "Headsets for the support desk", by: "Jun Park" },
  { id: "PR-209", title: "Colour proofing paper", by: "Mara Ellison" },
  { id: "PR-207", title: "Second monitor", by: "Ines Varga" },
  { id: "PR-205", title: "Courier account top-up", by: "Mara Ellison" },
];

const ME = "Mara Ellison";
const WHOSE = [
  { value: "mine", label: "Mine" },
  { value: "all", label: "Everyone" },
];

/**
 * A chapter title over three titled cards: one with an «i» that says how
 * its total is made and the total as its aside, one that opens the page it
 * summarises (`OpenLink`) and is narrowed by a control under its title, and
 * one with a menu in its title row and an action in its body.
 */
export default function PanelSample() {
  const [whose, setWhose] = useState("mine");
  const [topic, setTopic] = useState("Watercolour");
  const [materials, setMaterials] = useState(false);
  const shown = whose === "mine" ? REQUESTS.filter((request) => request.by === ME) : REQUESTS;

  return (
    <div className="flex flex-col gap-3">
      <SectionHeading title="December" hint="Everything dated this month, in the studio's currency.">
        <span className="text-xs text-ink-tertiary tabular-nums">{money(38_420)} invoiced</span>
      </SectionHeading>
      <Row>
        <Cell span={4}>
          <Panel
            title="Unpaid invoices"
            hint="Sent and not yet paid, the oldest first. Drafts are not counted."
            aside={<span className="tabular-nums">{money(UNPAID.reduce((sum, invoice) => sum + invoice.amount, 0))}</span>}
          >
            <ul className="flex flex-col pb-2">
              {UNPAID.map((invoice) => (
                <li key={invoice.id} className="flex min-w-0 items-center justify-between gap-3 px-4 py-2 text-body">
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-ink">{invoice.client}</span>
                    <span className="text-xs text-ink-tertiary">{invoice.days} days</span>
                  </span>
                  <span className="shrink-0 text-ink tabular-nums">{money(invoice.amount)}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </Cell>
        <Cell span={4}>
          <Panel
            title="Purchase requests"
            aside={<OpenLink to="/gallery/house" label="Open all requests" />}
            toolbar={<SegmentedControl aria-label="Whose requests" size="sm" options={WHOSE} value={whose} onValueChange={setWhose} />}
          >
            <ul className="flex flex-col pb-2">
              {shown.map((request) => (
                <li key={request.id} className="flex min-w-0 flex-col px-4 py-1.5">
                  <span className="truncate text-body text-ink">{request.title}</span>
                  <span className="text-xs text-ink-tertiary">
                    {request.id} · {request.by}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        </Cell>
        <Cell span={4}>
          <Panel
            title="Drawing workshop"
            aside={
              <DropdownMenu
                align="end"
                trigger={<MoreHorizontal aria-hidden />}
                triggerLabel="Choose a workshop"
                search="Find a workshop"
                groups={[{ items: ["Watercolour", "Charcoal", "Open studio"].map((label) => ({ id: label, label, onSelect: () => setTopic(label) })) }]}
              />
            }
          >
            <div className="flex flex-col items-start gap-3 px-4 pb-4">
              <p className="text-body text-ink">{topic}</p>
              <Button size="sm" aria-expanded={materials} onClick={() => setMaterials(!materials)}>
                {materials ? "Hide materials" : "Show materials"}
              </Button>
            </div>
            {materials && (topic === "Open studio" ? <PanelEmpty>No materials required.</PanelEmpty> : (
              <p className="px-4 pb-4 text-body text-ink">{topic === "Watercolour" ? "Round brush, paper and paints" : "Sketchbook and willow charcoal"}</p>
            ))}
          </Panel>
        </Cell>
      </Row>
    </div>
  );
}
