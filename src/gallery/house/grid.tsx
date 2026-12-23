import { day, money, num } from "@/house/format";
import { Cell, Row } from "@/house/layout/grid";
import { Panel } from "@/house/layout/panel";

const DUE = [
  { id: "INV-1043", client: "Fernbrook", due: "2026-12-21", amount: 4_200 },
  { id: "INV-1047", client: "Quillon", due: "2026-12-22", amount: 1_860 },
  { id: "INV-1049", client: "Tarn & Vale", due: "2026-12-23", amount: 7_350 },
  { id: "INV-1052", client: "Osk Works", due: "2026-12-24", amount: 980 },
  { id: "INV-1055", client: "Northfield Studio", due: "2026-12-26", amount: 3_120 },
];

const WAITING = [
  { id: "PR-212", title: "Headsets for the support desk", who: "Jun Park" },
  { id: "PR-209", title: "Colour proofing paper", who: "Ines Varga" },
];

const TICKETS = [
  { id: "T-881", title: "Order 2041 has not arrived" },
  { id: "T-879", title: "Wrong VAT number on an invoice" },
  { id: "T-874", title: "Change a delivery address" },
];

const rows = "flex min-w-0 items-center justify-between gap-3 px-4 py-2 text-sm";

/**
 * Two rows on the page's twelve columns: 8 and 4, then 4, 4 and 4. Cards in
 * a row end on one line whatever they hold; the 4-wide cell stacks two
 * cards and its last one grows to meet the 8. Below 768 px of page every
 * cell takes the whole width.
 */
export default function GridSample() {
  return (
    <div className="flex flex-col gap-4">
      <Row>
        <Cell span={8}>
          <Panel title="Invoices due this week" aside={money(DUE.reduce((sum, invoice) => sum + invoice.amount, 0))}>
            <ul className="flex flex-col pb-2">
              {DUE.map((invoice) => (
                <li key={invoice.id} className={rows}>
                  <span className="min-w-0 truncate text-ink">{invoice.client}</span>
                  <span className="flex shrink-0 items-center gap-4 tabular-nums">
                    <span className="text-xs text-ink-tertiary">{day(invoice.due)}</span>
                    <span className="w-16 text-right text-ink">{money(invoice.amount)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        </Cell>
        <Cell span={4}>
          <Panel title="Waiting on you" aside={num(WAITING.length)}>
            <ul className="flex flex-col pb-2">
              {WAITING.map((request) => (
                <li key={request.id} className="flex min-w-0 flex-col px-4 py-1.5">
                  <span className="truncate text-sm text-ink">{request.title}</span>
                  <span className="text-xs text-ink-tertiary">{request.who}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Studio note">
            <p className="px-4 pb-4 text-sm text-ink-secondary">The year closes on the 31st: invoices sent after the 28th are dated January.</p>
          </Panel>
        </Cell>
      </Row>
      <Row>
        <Cell span={4}>
          <Panel title="Orders today">
            <div className="flex flex-col gap-1 px-4 pb-4">
              <span className="text-2xl text-ink tabular-nums">{num(21)}</span>
              <span className="text-xs text-ink-tertiary">{money(1_930)} so far</span>
            </div>
          </Panel>
        </Cell>
        <Cell span={4}>
          <Panel title="Open tickets" aside={num(TICKETS.length)}>
            <ul className="flex flex-col pb-2">
              {TICKETS.map((ticket) => (
                <li key={ticket.id} className={rows}>
                  <span className="min-w-0 truncate text-ink">{ticket.title}</span>
                  <span className="shrink-0 text-xs text-ink-tertiary">{ticket.id}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </Cell>
        <Cell span={4}>
          <Panel title="Next payout">
            <p className="px-4 pb-4 text-sm text-ink-secondary">{day("2026-12-24")}</p>
          </Panel>
        </Cell>
      </Row>
    </div>
  );
}
