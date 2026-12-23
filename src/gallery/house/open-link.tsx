import { money, num } from "@/house/format";
import { Cell, Row } from "@/house/layout/grid";
import { OpenLink } from "@/house/layout/open-link";
import { Panel } from "@/house/layout/panel";

const WAITING = ["Headsets for the support desk", "Colour proofing paper, 20 packs", "Second monitor for the edit suite"];

/**
 * Two summary cards, each with the way into the page that explores it at
 * the end of its title row: alone, or after a small count. The glyph is
 * named by its tooltip and opens like any link (a new tab too).
 */
export default function OpenLinkSample() {
  return (
    <Row>
      <Cell span={6}>
        <Panel title="Unpaid invoices" aside={<OpenLink to="/gallery/house" label="Open the invoices" />}>
          <div className="flex flex-col gap-1 px-4 pb-4">
            <span className="text-2xl text-ink tabular-nums">{money(12_530)}</span>
            <span className="text-xs text-ink-tertiary">7 invoices, the oldest sent 34 days ago</span>
          </div>
        </Panel>
      </Cell>
      <Cell span={6}>
        <Panel
          title="Purchase requests"
          aside={
            <>
              <span className="tabular-nums">{num(WAITING.length)} waiting</span>
              <OpenLink to="/gallery/house" label="Open the requests" />
            </>
          }
        >
          <ul className="flex flex-col pb-2">
            {WAITING.map((title) => (
              <li key={title} className="truncate px-4 py-1.5 text-sm text-ink">
                {title}
              </li>
            ))}
          </ul>
        </Panel>
      </Cell>
    </Row>
  );
}
